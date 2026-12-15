import { describe, expect, it } from 'vitest';
import { interpret } from '../src/core/interpreter/interpret';
import { buildToolchain } from '../src/core/toolchain';
import { runWasm } from '../src/core/wasm/run-wasm';
import { TARGET_PROGRAMS } from './fixtures/target-programs';

describe('Integrated toolchain', () => {
  it('produces real canonical artifacts and equivalent execution', async () => {
    const fixture = TARGET_PROGRAMS.find(({ name }) => name === 'canonical');
    if (!fixture) throw new Error('Missing canonical fixture.');
    const result = await buildToolchain(fixture.source);
    if (!result.ok) throw new Error(JSON.stringify(result.diagnostics));
    const artifacts = result.value;
    expect(artifacts.tokens.at(-1)?.kind).toBe('EOF');
    expect(artifacts.execution.output).toEqual([12, 10, 8, 6, 4, 2, 0]);
    expect(artifacts.execution.trace).toHaveLength(24);
    expect(artifacts.execution.variables).toEqual({ base: 3, factor: 4, energy: 0 });
    expect(artifacts.optimization).toHaveLength(1);
    expect(interpret(artifacts.optimizedAst)).toEqual({
      ok: true,
      value: artifacts.execution,
    });
    expect(artifacts.c).toContain('int main(void)');
    expect(artifacts.python).toContain('def main():');
    expect(artifacts.wat).toContain('(func (export "run")');
    expect(await runWasm(artifacts.wasm)).toEqual({
      ok: true,
      value: artifacts.execution.output,
    });
  });

  it.each([
    ['print @;', 'ASTRA-L001'],
    ['print 1', 'ASTRA-P002'],
    ['print missing;', 'ASTRA-S001'],
    ['while(1==1){}', 'ASTRA-R001'],
  ])('returns diagnostics without artifacts for %s', async (source, code) => {
    const result = await buildToolchain(source);
    expect(result).toMatchObject({ ok: false, diagnostics: [{ code }] });
    expect(result).not.toHaveProperty('value');
  });

  it('builds an empty program and independent artifacts on repeated calls', async () => {
    const first = await buildToolchain('');
    const second = await buildToolchain('');
    expect(first.ok).toBe(true);
    expect(second).toEqual(first);
    if (!first.ok || !second.ok) throw new Error('Expected successful builds.');
    expect(first.value.wasm).not.toBe(second.value.wasm);
    expect(first.value.execution.output).toEqual([]);
    expect(await runWasm(first.value.wasm)).toEqual({ ok: true, value: [] });
  });
});
