import wabt from 'wabt';
import type { Result } from '../result';

/** Assemble and validate WAT, retaining independent bytes after WABT cleanup. */
export async function assembleWat(wat: string): Promise<Result<Uint8Array>> {
  try {
    const toolkit = await wabt();
    const module = toolkit.parseWat('program.wat', wat);
    try {
      module.resolveNames();
      module.validate();
      const { buffer } = module.toBinary({ log: false, write_debug_names: true });
      return { ok: true, value: Uint8Array.from(buffer) };
    } finally {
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
