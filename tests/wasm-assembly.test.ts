import { describe, expect, it } from 'vitest';
import { assembleWat } from '../src/core/wasm/assemble-wat';
import { generateWat } from '../src/core/wasm/generate-wat';
import { validatedTargetProgram } from './fixtures/target-programs';

describe('T14 binary assembly', () => {
  it('assembles a valid real binary with the expected imports and exports', async () => {
    const result = await assembleWat(generateWat(validatedTargetProgram('x=2;print x;')));
    if (!result.ok) throw new Error(JSON.stringify(result.diagnostics));
    expect([...result.value.slice(0, 8)]).toEqual([0, 97, 115, 109, 1, 0, 0, 0]);
    const module = await WebAssembly.compile(Uint8Array.from(result.value));
    expect(WebAssembly.Module.imports(module)).toEqual([
      { module: 'env', name: 'print', kind: 'function' },
    ]);
    expect(WebAssembly.Module.exports(module)).toEqual([{ name: 'run', kind: 'function' }]);
  });

  it.each(['not wat', '(module (func i32.add))'])('reports W001 for %s', async (wat) => {
    expect(await assembleWat(wat)).toMatchObject({
      ok: false,
      diagnostics: [{ code: 'ASTRA-W001', phase: 'wasm' }],
    });
  });

  it('retains independent binary bytes and recovers after assembly failure', async () => {
    const wat = generateWat(validatedTargetProgram('print 7;'));
    const first = await assembleWat(wat);
    expect((await assembleWat('invalid')).ok).toBe(false);
    const second = await assembleWat(wat);
    expect(first.ok).toBe(true);
    expect(second).toEqual(first);
    if (!first.ok || !second.ok) throw new Error('Expected valid binaries.');
    expect(first.value).not.toBe(second.value);
    expect(WebAssembly.validate(Uint8Array.from(first.value))).toBe(true);
  });
});
