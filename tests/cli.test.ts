import { mkdtemp, mkdir, readFile, readdir, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { runCli } from '../src/cli/cli';
import { runWasm } from '../src/core/wasm/run-wasm';

let root: string;
beforeEach(async () => {
  root = await mkdtemp(join(tmpdir(), 'astra-cli-'));
});
afterEach(async () => {
  await rm(root, { recursive: true, force: true });
});

describe('CLI artifact publication', () => {
  it('writes complete deterministic artifacts and an executable binary', async () => {
    const source = join(root, 'input.astra');
    const output = join(root, 'output');
    const log = vi.fn();
    await writeFile(source, 'x=2+2;print x;');
    expect(await runCli([source, output], log)).toBe(0);
    expect((await readdir(output)).sort()).toEqual([
      '.astra-toolchain',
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
    expect(await readFile(join(output, 'output.txt'), 'utf8')).toBe('4\n');
    const wasm = await readFile(join(output, 'program.wasm'));
    expect(await runWasm(wasm)).toEqual({ ok: true, value: [4] });
    expect(await runCli([source, output], log)).toBe(0);
    expect(await readFile(join(output, 'program.wasm'))).toEqual(wasm);
  });

  it('removes stale artifacts when compilation fails', async () => {
    const source = join(root, 'input.astra');
    const output = join(root, 'output');
    const log = vi.fn();
    await writeFile(source, 'print 1;');
    expect(await runCli([source, output], log)).toBe(0);
    await writeFile(source, 'print missing;');
    expect(await runCli([source, output], log, log)).toBe(1);
    expect(log).toHaveBeenCalledWith(expect.stringContaining('ASTRA-S001'));
    await expect(readdir(output)).rejects.toMatchObject({ code: 'ENOENT' });
  });

  it('preserves unrelated output directories and source files', async () => {
    const output = join(root, 'existing');
    await mkdir(output);
    const source = join(output, 'input.astra');
    await writeFile(source, 'print 1;');
    const log = vi.fn();
    expect(await runCli([source, output], log, log)).toBe(1);
    const outside = join(root, 'outside.astra');
    await writeFile(outside, 'print 2;');
    expect(await runCli([outside, output], log, log)).toBe(1);
    expect(await readFile(source, 'utf8')).toBe('print 1;');
  });

  it('reports unreadable sources and provides usage help', async () => {
    const log = vi.fn();
    expect(await runCli([join(root, 'missing'), join(root, 'out')], log, log)).toBe(1);
    expect(await runCli(['--help'], log, log)).toBe(0);
    expect(await runCli(['a', 'b', 'c'], log, log)).toBe(1);
  });
});
