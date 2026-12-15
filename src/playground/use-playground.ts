import { useEffect, useRef, useState } from 'react';
import type { Diagnostic } from '../core/diagnostic';
import type { ToolchainArtifacts } from '../core/toolchain';
import { EXAMPLES } from './examples';
import { createWorkerClient } from './worker-client';

type Status = 'idle' | 'building' | 'ready' | 'wasm' | 'success' | 'error' | 'cancelled';

export function usePlayground() {
  const [example, setExample] = useState(0);
  const [source, setSource] = useState<string>(EXAMPLES[0].source);
  const [status, setStatus] = useState<Status>('idle');
  const [artifacts, setArtifacts] = useState<ToolchainArtifacts>();
  const [wasmOutput, setWasmOutput] = useState<readonly number[]>();
  const [diagnostics, setDiagnostics] = useState<readonly Diagnostic[]>([]);
  const revision = useRef(0);
  const [client] = useState(() =>
    createWorkerClient(
      () => new Worker(new URL('./astra.worker.ts', import.meta.url), { type: 'module' }),
    ),
  );

  useEffect(
    () => () => {
      client.cancel();
    },
    [client],
  );

  function invalidate(next: string): void {
    revision.current += 1;
    client.cancel();
    setSource(next);
    setArtifacts(undefined);
    setWasmOutput(undefined);
    setDiagnostics([]);
    setStatus('idle');
  }

  function selectExample(index: number): void {
    const selected = EXAMPLES[index];
    if (!selected) return;
    setExample(index);
    invalidate(selected.source);
  }

  function stop(): void {
    revision.current += 1;
    client.cancel();
    setStatus('cancelled');
  }

  async function run(all = false): Promise<void> {
    const id = ++revision.current;
    setArtifacts(undefined);
    setWasmOutput(undefined);
    setDiagnostics([]);
    setStatus('building');
    const outcome = await client.run({ id, kind: 'build', source });
    if (id !== revision.current) return;
    if (outcome.kind === 'error') {
      setDiagnostics([outcome.diagnostic]);
      setStatus('error');
    } else if (outcome.kind === 'cancelled') {
      setStatus('cancelled');
    } else if (outcome.reply.kind === 'build') {
      const result = outcome.reply.result;
      if (result.ok) {
        setArtifacts(result.value);
        if (all) {
          await executeBinary(result.value);
        } else {
          setStatus('ready');
        }
      } else {
        setDiagnostics(result.diagnostics);
        setStatus('error');
      }
    }
  }

  async function runBinary(): Promise<void> {
    if (artifacts) await executeBinary(artifacts);
  }

  async function executeBinary(current: ToolchainArtifacts): Promise<void> {
    const id = ++revision.current;
    setWasmOutput(undefined);
    setDiagnostics([]);
    setStatus('wasm');
    const outcome = await client.run({ id, kind: 'wasm', bytes: current.wasm });
    if (id !== revision.current) return;
    if (outcome.kind === 'error') {
      setDiagnostics([outcome.diagnostic]);
      setStatus('error');
    } else if (outcome.kind === 'cancelled') {
      setStatus('cancelled');
    } else if (outcome.reply.kind === 'wasm') {
      const result = outcome.reply.result;
      if (result.ok) {
        setWasmOutput(result.value);
        setStatus('success');
      } else {
        setDiagnostics(result.diagnostics);
        setStatus('error');
      }
    }
  }

  const busy = status === 'building' || status === 'wasm';
  const equivalent =
    wasmOutput !== undefined &&
    artifacts !== undefined &&
    wasmOutput.length === artifacts.execution.output.length &&
    wasmOutput.every((value, index) => value === artifacts.execution.output[index]);
  return {
    example,
    source,
    status,
    artifacts,
    wasmOutput,
    diagnostics,
    busy,
    equivalent,
    invalidate,
    selectExample,
    stop,
    run,
    runBinary,
  };
}
