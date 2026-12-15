import type { Result } from '../core/result';
import type { ToolchainArtifacts } from '../core/toolchain';

export type WorkerRequest =
  | { readonly id: number; readonly kind: 'build'; readonly source: string }
  | { readonly id: number; readonly kind: 'wasm'; readonly bytes: Uint8Array };

export type WorkerReply =
  | { readonly id: number; readonly kind: 'build'; readonly result: Result<ToolchainArtifacts> }
  | { readonly id: number; readonly kind: 'wasm'; readonly result: Result<readonly number[]> };

export const WORKER_TIMEOUT_MS = 5000;
