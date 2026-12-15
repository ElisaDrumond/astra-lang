import { describe, expect, it } from 'vitest';
import { interpret } from '../src/core/interpreter/interpret';
import { optimize } from '../src/core/optimizer/optimize';
import { generateC } from '../src/core/transpilers/c/generate-c';
import { generatePython } from '../src/core/transpilers/python/generate-python';
import { createTargetNames, GenerationContractError } from '../src/core/transpilers/target-names';
import {
  parseTargetProgram,
  TARGET_PROGRAMS,
  validatedTargetProgram,
} from './fixtures/target-programs';

const GENERATORS = [
  { name: 'C', generate: generateC },
  { name: 'Python', generate: generatePython },
];

describe.each(GENERATORS)('T13 $name generation', ({ generate, name }) => {
  it.each(TARGET_PROGRAMS)('generates deterministic complete source for $name', ({ source }) => {
    const original = validatedTargetProgram(source);
    const before = structuredClone(original);
    const first = generate(original);
    expect(first.endsWith('\n')).toBe(true);
    expect(first).toContain(name === 'C' ? 'int main(void)' : 'def main():');
    expect(first).toContain(name === 'C' ? '#include <inttypes.h>' : "if __name__ == '__main__':");
    expect(generate(original)).toBe(first);
    expect(original).toEqual(before);
    const optimized = optimize(original).program;
    expect(generate(optimized)).toBe(generate(optimized));
    expect(interpret(optimized)).toEqual(interpret(original));
  });

  it('rejects semantically invalid inputs before source emission with typed diagnostics', () => {
    const ast = parseTargetProgram('print missing;');
    expect(() => generate(ast)).toThrow(GenerationContractError);
    try {
      generate(ast);
    } catch (error) {
      if (!(error instanceof GenerationContractError)) throw error;
      expect(error.diagnostics).toMatchObject([
        { code: 'ASTRA-S001', phase: 'semantic', span: { start: 6, end: 13 } },
      ]);
    }
  });

  it('does not trust an earlier validation after the AST is modified', () => {
    const ast = validatedTargetProgram('x=1;print x;');
    const statement = ast.statements[1];
    if (statement?.kind !== 'Print' || statement.value.kind !== 'Variable')
      throw new Error('Expected variable read.');
    Reflect.set(statement.value, 'name', 'missing');
    expect(() => generate(ast)).toThrow(GenerationContractError);
  });

  it('accepts a deeply frozen AST', () => {
    const ast = validatedTargetProgram('x=1;if(x>0){x=x-1;}print x;');
    function freeze(value: unknown): void {
      if (value !== null && typeof value === 'object') {
        for (const child of Object.values(value)) freeze(child);
        Object.freeze(value);
      }
    }
    freeze(ast);
    expect(generate(ast)).toContain('v0');
  });
});

describe('shared deterministic target names', () => {
  it('collects every target in source order, including body-only and repeated assignments', () => {
    expect([
      ...createTargetNames(
        validatedTargetProgram('z=1;if(z>0){class=2;while(z<0){__proto__=3;}}z=4;constructor=5;'),
      ),
    ]).toEqual([
      ['z', 'v0'],
      ['class', 'v1'],
      ['__proto__', 'v2'],
      ['constructor', 'v3'],
    ]);
  });

  it('keeps helpers and source identifiers separate in both targets', () => {
    const ast = validatedTargetProgram(
      'main=1;astra_add=2;astra_i32=3;v0=4;__proto__=5;print main+astra_add+astra_i32+v0+__proto__;',
    );
    expect(generateC(ast)).toContain('uint32_t v4 = UINT32_C(0);');
    expect(generatePython(ast)).toContain('v4 = (5)');
    expect(generateC(ast)).not.toContain('__proto__');
    expect(generatePython(ast)).not.toContain('__proto__');
  });
});

describe('target-specific arithmetic and empty bodies', () => {
  it('emits unsigned C11 arithmetic and safe optimized negative literals', () => {
    const ast = optimize(validatedTargetProgram('print 2147483647+1;print -1;')).program;
    const code = generateC(ast);
    expect(code).toContain('UINT32_C(2147483648)');
    expect(code).toContain('UINT32_C(4294967295)');
    expect(code).toContain('(uint64_t)left * (uint64_t)right');
    expect(code).toContain('INT64_C(4294967296)');
    expect(code).toContain('return 0;');
  });

  it('emits pass at each empty Python body and wraps every arithmetic node', () => {
    const code = generatePython(
      validatedTargetProgram('x=1;print -(x+2)*3-4;if(x==1){}while(x<0){}'),
    );
    expect(code.match(/astra_i32\(/g)).toHaveLength(5);
    expect(code).toContain('    if (v0 == (1)):\n        pass');
    expect(code).toContain('    while (v0 < (0)):\n        pass');
    expect(generatePython(validatedTargetProgram(''))).toContain('def main():\n    pass');
  });
});
