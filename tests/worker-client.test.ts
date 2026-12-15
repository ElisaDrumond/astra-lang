import { afterEach, describe, expect, it, vi } from 'vitest';
import { createWorkerClient } from '../src/playground/worker-client';
import type { WorkerPort } from '../src/playground/worker-client';
import type { WorkerReply } from '../src/playground/worker-protocol';

function fakeWorker() {
  const port: WorkerPort = {
    onmessage: null,
    onerror: null,
    onmessageerror: null,
    postMessage: vi.fn(),
    terminate: vi.fn(),
  };
  function send(reply: WorkerReply): void {
    port.onmessage?.call(port as Worker, new MessageEvent('message', { data: reply }));
  }
  return { port, send };
}

afterEach(() => {
  vi.useRealTimers();
});

describe('Playground worker isolation', () => {
  it('accepts only a matching request and terminates after completion', async () => {
    const worker = fakeWorker();
    const client = createWorkerClient(() => worker.port);
    const pending = client.run({ id: 1, kind: 'wasm', bytes: new Uint8Array() });
    worker.send({ id: 2, kind: 'wasm', result: { ok: true, value: [99] } });
    expect(worker.port.terminate).not.toHaveBeenCalled();
    worker.send({ id: 1, kind: 'wasm', result: { ok: true, value: [4] } });
    expect(await pending).toMatchObject({ kind: 'reply', reply: { id: 1 } });
    expect(worker.port.terminate).toHaveBeenCalledOnce();
  });

  it('terminates silent workers at the timeout', async () => {
    vi.useFakeTimers();
    const worker = fakeWorker();
    const client = createWorkerClient(() => worker.port);
    const pending = client.run({ id: 1, kind: 'build', source: '' });
    await vi.advanceTimersByTimeAsync(5000);
    expect(await pending).toMatchObject({
      kind: 'error',
      diagnostic: { code: 'ASTRA-R002' },
    });
    expect(worker.port.terminate).toHaveBeenCalledOnce();
  });

  it('cancels previous work and ignores late replies', async () => {
    const first = fakeWorker();
    const second = fakeWorker();
    const create = vi.fn().mockReturnValueOnce(first.port).mockReturnValueOnce(second.port);
    const client = createWorkerClient(create);
    const old = client.run({ id: 1, kind: 'build', source: '' });
    const current = client.run({ id: 2, kind: 'wasm', bytes: new Uint8Array() });
    expect(await old).toEqual({ kind: 'cancelled' });
    first.send({ id: 1, kind: 'wasm', result: { ok: true, value: [99] } });
    client.cancel();
    expect(await current).toEqual({ kind: 'cancelled' });
    expect(first.port.terminate).toHaveBeenCalledOnce();
    expect(second.port.terminate).toHaveBeenCalledOnce();
  });

  it('reports worker creation failures', async () => {
    const client = createWorkerClient(() => {
      throw new Error('unavailable');
    });
    expect(await client.run({ id: 1, kind: 'build', source: '' })).toMatchObject({
      kind: 'error',
      diagnostic: { code: 'ASTRA-W002' },
    });
  });
});
