import { describe, expect, it } from 'vitest';
import { buildToolchain } from '../src/core/toolchain';
import { archiveArtifacts } from '../src/playground/artifact-archive';

describe('Artifact ZIP export', () => {
  it('stores all ten files and preserves real WebAssembly bytes', async () => {
    const built = await buildToolchain('print 42;');
    if (!built.ok) throw new Error('Fixture failed.');
    const zip = archiveArtifacts(built.value);
    const view = new DataView(zip.buffer, zip.byteOffset, zip.byteLength);
    const decoder = new TextDecoder();
    const files = new Map<string, Uint8Array>();
    let offset = 0;
    while (view.getUint32(offset, true) === 0x04034b50) {
      const size = view.getUint32(offset + 18, true);
      const nameLength = view.getUint16(offset + 26, true);
      const start = offset + 30 + nameLength;
      files.set(decoder.decode(zip.slice(offset + 30, start)), zip.slice(start, start + size));
      offset = start + size;
    }
    expect([...files.keys()].sort()).toEqual([
      'ast.json',
      'optimization.json',
      'optimized-ast.json',
      'output.txt',
      'program.c',
      'program.py',
      'program.wasm',
      'program.wat',
      'tokens.json',
      'trace.json',
    ]);
    expect(decoder.decode(files.get('output.txt'))).toBe('42\n');
    expect(files.get('program.wasm')).toEqual(built.value.wasm);
    expect(view.getUint32(offset, true)).toBe(0x02014b50);
    expect(view.getUint32(zip.length - 22, true)).toBe(0x06054b50);
    expect(view.getUint16(zip.length - 12, true)).toBe(10);
    expect(archiveArtifacts(built.value)).toEqual(zip);
  });
});
