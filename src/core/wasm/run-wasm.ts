import { DEFAULT_LIMITS } from '../interpreter/execution';
import type { Limits } from '../interpreter/execution';
import type { Result } from '../result';

/**
 * Execute a real binary in a fresh instance. For user programs, the caller must
 * run this adapter in a terminable worker; an output cap cannot stop silent loops.
 */
export async function runWasm(
  bytes: Uint8Array,
  limits: Pick<Limits, 'maxOutput'> = DEFAULT_LIMITS,
): Promise<Result<readonly number[]>> {
  const { maxOutput } = limits;
  if (!Number.isSafeInteger(maxOutput) || maxOutput < 0) {
    return {
      ok: false,
      diagnostics: [
        {
          code: 'ASTRA-R004',
          phase: 'runtime',
          message: 'Invalid WASM output limit: maxOutput must be a nonnegative safe integer.',
        },
      ],
    };
  }

  const output: number[] = [];
  const outputLimit = new Error('WASM output budget exceeded; print fewer values.');
  try {
    const module = await WebAssembly.compile(Uint8Array.from(bytes));
    const instance = await WebAssembly.instantiate(module, {
      env: {
        print(value: number): void {
          if (output.length >= maxOutput) throw outputLimit;
          output.push(value);
        },
      },
    });
    const run = instance.exports.run;
    if (typeof run !== 'function') throw new Error('Missing WASM run function export.');
    (run as () => void)();
    return { ok: true, value: Object.freeze(output) };
  } catch (error) {
    if (error === outputLimit) {
      return {
        ok: false,
        diagnostics: [{ code: 'ASTRA-R001', phase: 'runtime', message: outputLimit.message }],
      };
    }
    const detail = error instanceof Error ? error.message : 'Unknown execution failure.';
    return {
      ok: false,
      diagnostics: [
        { code: 'ASTRA-W002', phase: 'wasm', message: `WASM execution failed: ${detail}` },
      ],
    };
  }
}
