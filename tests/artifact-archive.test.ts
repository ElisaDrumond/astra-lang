import { describe, expect, it } from 'vitest';
import { buildToolchain } from '../src/core/toolchain';
import { archiveArtifacts } from '../src/playground/artifact-archive';

describe('Artifact ZIP export', () => {
  it('stores all ten files and preserves real WebAssembly bytes', async () => {
    const built = await buildToolchain('print 42;');
    if (!built.ok) throw new Error('Fixture failed.');
    const exportedAt = new Date(2026, 11, 15, 18, 51, 24);
    const zip = archiveArtifacts(built.value, exportedAt);
    const dosDate = (46 << 9) | (12 << 5) | 15;
    const dosTime = (18 << 11) | (51 << 5) | 12;
    const view = new DataView(zip.buffer, zip.byteOffset, zip.byteLength);
    const decoder = new TextDecoder();
    const files = new Map<string, Uint8Array>();
    let offset = 0;
    while (view.getUint32(offset, true) === 0x04034b50) {
      expect(view.getUint16(offset + 10, true)).toBe(dosTime);
      expect(view.getUint16(offset + 12, true)).toBe(dosDate);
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
    let central = offset;
    for (let index = 0; index < 10; index += 1) {
      expect(view.getUint32(central, true)).toBe(0x02014b50);
      expect(view.getUint16(central + 12, true)).toBe(dosTime);
      expect(view.getUint16(central + 14, true)).toBe(dosDate);
      central += 46 + view.getUint16(central + 28, true);
    }
    expect(archiveArtifacts(built.value, exportedAt)).toEqual(zip);
    expect(archiveArtifacts(built.value, new Date(2026, 11, 16, 18, 51, 24))).not.toEqual(zip);
  });
});
