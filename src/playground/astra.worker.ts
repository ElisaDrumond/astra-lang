import { buildToolchain } from '../core/toolchain';
import { runWasm } from '../core/wasm/run-wasm';
import type { WorkerReply, WorkerRequest } from './worker-protocol';

const scope = self as unknown as {
  onmessage: ((event: MessageEvent<WorkerRequest>) => void) | null;
  postMessage: (reply: WorkerReply) => void;
};

scope.onmessage = ({ data }) => {
  void execute(data);
};

async function execute(request: WorkerRequest): Promise<void> {
  if (request.kind === 'build') {
    scope.postMessage({
      id: request.id,
      kind: 'build',
      result: await buildToolchain(request.source),
    });
  } else {
    scope.postMessage({
      id: request.id,
      kind: 'wasm',
      result: await runWasm(request.bytes),
    });
  }
}
