import { describe, expect, it } from 'vitest';
import { optimize } from '../src/core/optimizer/optimize';
import { GenerationContractError } from '../src/core/transpilers/target-names';
import { generateWat } from '../src/core/wasm/generate-wat';
import {
  parseTargetProgram,
  TARGET_PROGRAMS,
  validatedTargetProgram,
} from './fixtures/target-programs';

describe('T14 WAT generation', () => {
  it.each(TARGET_PROGRAMS)('generates deterministic WAT for $name', ({ source }) => {
    const original = validatedTargetProgram(source);
    const before = structuredClone(original);
    const wat = generateWat(original);
    expect(wat.startsWith('(module\n')).toBe(true);
    expect(wat.endsWith(')\n')).toBe(true);
    expect(wat).toContain('(import "env" "print" (func $print (param i32)))');
    expect(wat).toContain('(func (export "run")');
    expect(generateWat(original)).toBe(wat);
    expect(original).toEqual(before);
    const optimized = optimize(original).program;
    expect(generateWat(optimized)).toBe(generateWat(optimized));
  });

  it('uses stack instructions in operand order with signed comparisons', () => {
    const source = 'x=2+3*4;print -x; if(x>0){} if(x<0){} if(x==0){}';
    const wat = generateWat(validatedTargetProgram(source));
    expect(wat).toContain(
      'i32.const 2\n    i32.const 3\n    i32.const 4\n    i32.mul\n    i32.add\n    local.set $v0',
    );
    expect(wat).toContain('i32.const 0\n    local.get $v0\n    i32.sub\n    call $print');
    for (const instruction of ['i32.gt_s', 'i32.lt_s', 'i32.eq']) {
      expect(wat).toContain(instruction);
    }
  });

  it('declares mangled locals upfront and uses distinct nested loop labels', () => {
    const wat = generateWat(
      validatedTargetProgram(
        'constructor=2;while(constructor>0){__proto__=1;while(__proto__>0){__proto__=__proto__-1;}constructor=constructor-1;}',
      ),
    );
    expect(wat).toContain('(local $v0 i32)\n    (local $v1 i32)');
    expect(wat).not.toContain('__proto__');
    for (const id of ['0', '1']) {
      expect(wat).toContain(`block $exit${id}`);
      expect(wat).toContain(`loop $loop${id}`);
      expect(wat).toContain(`br_if $exit${id}`);
      expect(wat).toContain(`br $loop${id}`);
    }
  });

  it('keeps maximum-depth WAT compact without dropping nested controls', () => {
    const source = 'x=1;' + 'while(x>0){'.repeat(128) + 'x=0;' + '}'.repeat(128);
    const wat = generateWat(validatedTargetProgram(source));
    expect(wat.match(/\bloop \$loop\d+/g)).toHaveLength(128);
    expect(wat.match(/\bblock \$exit\d+/g)).toHaveLength(128);
    expect(wat.length).toBeLessThan(60_000);
    expect(wat).toContain('(global $v0 (mut i32) (i32.const 0))');
    expect(wat).toContain('(func $body0');
    expect(wat).toContain('call $body0');
  });

  it('emits signed optimized constants', () => {
    const ast = optimize(validatedTargetProgram('print 2147483647+1;print -1;')).program;
    expect(generateWat(ast)).toContain('i32.const -2147483648');
    expect(generateWat(ast)).toContain('i32.const -1');
  });

  it('rejects unvalidated variable reads', () => {
    const ast = parseTargetProgram('print missing;');
    expect(() => generateWat(ast)).toThrow(GenerationContractError);
  });
});
