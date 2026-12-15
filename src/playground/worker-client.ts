import type { Diagnostic } from '../core/diagnostic';
import { WORKER_TIMEOUT_MS } from './worker-protocol';
import type { WorkerReply, WorkerRequest } from './worker-protocol';

export type WorkerPort = Pick<Worker, 'onmessage' | 'onerror' | 'onmessageerror' | 'postMessage' | 'terminate'>;
export type WorkerOutcome =
  | { readonly kind: 'reply'; readonly reply: WorkerReply }
  | { readonly kind: 'error'; readonly diagnostic: Diagnostic }
  | { readonly kind: 'cancelled' };

export function createWorkerClient(
  create: () => WorkerPort,
  timeout = WORKER_TIMEOUT_MS,
) {
  let cancelActive: (() => void) | undefined;

  function cancel(): void {
    cancelActive?.();
  }

  function run(request: WorkerRequest): Promise<WorkerOutcome> {
    cancel();
    return new Promise((resolve) => {
      let worker: WorkerPort;
      try {
        worker = create();
      } catch {
        resolve({
          kind: 'error',
          diagnostic: { code: 'ASTRA-W002', phase: 'wasm', message: 'Worker creation failed.' },
        });
        return;
      }

      let active = true;
      const finish = (outcome: WorkerOutcome): void => {
        if (!active) return;
        active = false;
        clearTimeout(timer);
        worker.terminate();
        cancelActive = undefined;
        resolve(outcome);
      };
      const failed = (): void => {
        finish({
          kind: 'error',
          diagnostic: { code: 'ASTRA-W002', phase: 'wasm', message: 'Worker execution failed.' },
        });
      };
      const timer = setTimeout(() => {
        finish({
          kind: 'error',
          diagnostic: {
            code: 'ASTRA-R002',
            phase: 'runtime',
            message: 'Execution exceeded the worker time limit.',
          },
        });
      }, timeout);
      cancelActive = () => {
        finish({ kind: 'cancelled' });
      };
      worker.onmessage = (event: MessageEvent<WorkerReply>) => {
        if (event.data.id === request.id && event.data.kind === request.kind) {
          finish({ kind: 'reply', reply: event.data });
        }
      };
      worker.onerror = failed;
      worker.onmessageerror = failed;
      try {
        worker.postMessage(request);
      } catch {
        failed();
      }
    });
  }

  return { run, cancel };
}
