import wabt from 'wabt';
import type { Result } from '../result';

/** Assemble and validate WAT, retaining independent bytes after WABT cleanup. */
export async function assembleWat(wat: string): Promise<Result<Uint8Array>> {
  try {
    const deep = wat.length > 100_000;
    if (deep) console.info('WABT probe: initialize');
    const toolkit = await wabt();
    if (deep) console.info('WABT probe: parseWat');
    const module = toolkit.parseWat('program.wat', wat);
    try {
      if (deep) console.info('WABT probe: resolveNames');
      module.resolveNames();
      if (deep) console.info('WABT probe: validate');
      module.validate();
      if (deep) console.info('WABT probe: toBinary');
      const { buffer } = module.toBinary({ log: false, write_debug_names: true });
      return { ok: true, value: Uint8Array.from(buffer) };
    } finally {
      if (deep) console.info('WABT probe: destroy');
      module.destroy();
    }
  } catch (error) {
    const detail = error instanceof Error ? error.message : 'Unknown assembly failure.';
    return {
      ok: false,
      diagnostics: [
        { code: 'ASTRA-W001', phase: 'wasm', message: `WAT assembly failed: ${detail}` },
      ],
    };
  }
}
