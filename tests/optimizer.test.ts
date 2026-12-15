import { readFileSync } from 'node:fs';
import { describe, expect, expectTypeOf, it } from 'vitest';
import type { Expression, Program } from '../src/core/ast/nodes';
import { interpret } from '../src/core/interpreter/interpret';
import { tokenize } from '../src/core/lexer/tokenize';
import { optimize } from '../src/core/optimizer/optimize';
import type { OptimizationRecord, OptimizationResult } from '../src/core/optimizer/optimization';
import { parse } from '../src/core/parser/parse';
import { validate } from '../src/core/semantic/validate';

function program(source: string): Program {
  const tokens = tokenize(source);
  if (!tokens.ok) throw new Error(JSON.stringify(tokens.diagnostics));
  const ast = parse(tokens.value);
  if (!ast.ok) throw new Error(JSON.stringify(ast.diagnostics));
  const result = validate(ast.value);
  if (!result.ok) throw new Error(JSON.stringify(result.diagnostics));
  return result.value;
}

function printValue(ast: Program): Expression {
  const statement = ast.statements[0];
  if (statement?.kind !== 'Print') throw new Error('Expected a Print statement.');
  return statement.value;
}

function equivalent(original: Program, optimized: Program) {
  const before = interpret(original);
  const after = interpret(optimized);
  if (!before.ok) throw new Error(JSON.stringify(before.diagnostics));
  if (!after.ok) throw new Error(JSON.stringify(after.diagnostics));
  expect(after.value.output).toEqual(before.value.output);
  expect(after.value.variables).toEqual(before.value.variables);
  // Full event equality includes order, source spans, values and independent snapshots.
  expect(after.value.trace).toEqual(before.value.trace);
  return after.value;
}

describe('T12: constant arithmetic', () => {
  it.each([
    ['2+3', 5, 'fold-add-i32'],
    ['2-3', -1, 'fold-subtract-i32'],
    ['2*3', 6, 'fold-multiply-i32'],
    ['-2', -2, 'fold-negate-i32'],
    ['2147483647+1', -2147483648, 'fold-add-i32'],
    ['-2147483647-2', 2147483647, 'fold-subtract-i32'],
    ['65536*65536', 0, 'fold-multiply-i32'],
    ['2147483647*2147483647', 1, 'fold-multiply-i32'],
    ['-(-2147483647-1)', -2147483648, 'fold-negate-i32'],
    ['--2', 2, 'fold-negate-i32'],
    ['2+3*4', 14, 'fold-add-i32'],
    ['(2+3)*4', 20, 'fold-multiply-i32'],
    ['8-3-2', 3, 'fold-subtract-i32'],
    ['-2*3', -6, 'fold-multiply-i32'],
  ])('folds %s using signed i32 semantics', (source, value, rule) => {
    const original = program(`print ${source};`);
    const result = optimize(original);
    expect(printValue(result.program)).toEqual({
      kind: 'Integer',
      value,
      span: printValue(original).span,
    });
    expect(result.records.at(-1)?.rule).toBe(rule);
    expect(equivalent(original, result.program).output).toEqual([value]);
  });

  it('records local before/after nodes in left-to-right bottom-up order', () => {
    const source = 'print -(2+3)*(4-1);';
    const original = program(source);
    const { program: optimized, records } = optimize(original);
    expect(records.map(({ rule, after }) => [rule, after.value])).toEqual([
      ['fold-add-i32', 5],
      ['fold-negate-i32', -5],
      ['fold-subtract-i32', 3],
      ['fold-multiply-i32', -15],
    ]);
    expect(records.map(({ span }) => source.slice(span.start, span.end))).toEqual([
      '(2+3)',
      '-(2+3)',
      '(4-1)',
      '-(2+3)*(4-1)',
    ]);
    expect(records[1]?.before).toMatchObject({
      kind: 'Unary',
      operand: { kind: 'Integer', value: 5 },
    });
    expect(records[3]?.before).toMatchObject({
      kind: 'Binary',
      operator: '*',
      left: { kind: 'Integer', value: -5 },
      right: { kind: 'Integer', value: 3 },
    });
    for (const record of records) {
      expect(record.before.span).toEqual(record.span);
      expect(record.after.span).toEqual(record.span);
    }
    expect(equivalent(original, optimized).output).toEqual([-15]);
  });

  it('folds constants within variable-dependent expressions without substituting reads', () => {
    const original = program('x=3;print x*(2+3)+(4*5);');
    const result = optimize(original);
    expect(result.records.map(({ after }) => after.value)).toEqual([5, 20]);
    expect(result.program.statements[1]).toMatchObject({
      kind: 'Print',
      value: {
        kind: 'Binary',
        operator: '+',
        left: {
          kind: 'Binary',
          operator: '*',
          left: { kind: 'Variable', name: 'x' },
          right: { kind: 'Integer', value: 5 },
        },
        right: { kind: 'Integer', value: 20 },
      },
    });
    expect(equivalent(original, result.program).output).toEqual([35]);
  });
});

describe('T12: statements, conditions and control structure', () => {
  it('folds assignments, comparison operands and nested bodies without folding Compare', () => {
    const original = program('x=1+2;if(1+2<3*4){while(x>1+0){print -(2+1);x=x-(1+0);}}print x;');
    const result = optimize(original);
    expect(result.records.map(({ rule }) => rule)).toEqual([
      'fold-add-i32',
      'fold-add-i32',
      'fold-multiply-i32',
      'fold-add-i32',
      'fold-add-i32',
      'fold-negate-i32',
      'fold-add-i32',
    ]);
    expect(result.program.statements).toMatchObject([
      { kind: 'Assign', name: 'x', value: { kind: 'Integer', value: 3 } },
      {
        kind: 'If',
        condition: {
          kind: 'Compare',
          operator: '<',
          left: { kind: 'Integer', value: 3 },
          right: { kind: 'Integer', value: 12 },
        },
        body: [
          {
            kind: 'While',
            condition: { kind: 'Compare', operator: '>' },
            body: [
              { kind: 'Print', value: { kind: 'Integer', value: -3 } },
              { kind: 'Assign', name: 'x', value: { kind: 'Binary', operator: '-' } },
            ],
          },
        ],
      },
      { kind: 'Print', value: { kind: 'Variable', name: 'x' } },
    ]);
    expect(equivalent(original, result.program).output).toEqual([-3, -3, 1]);
  });

  it.each(['>', '<', '=='])(
    'preserves the %s comparison even when both operands are constant',
    (operator) => {
      const original = program(`if(1+1 ${operator} 2*2){print 3+4;}`);
      const result = optimize(original);
      expect(result.program.statements[0]).toMatchObject({
        kind: 'If',
        condition: {
          kind: 'Compare',
          operator,
          left: { kind: 'Integer', value: 2 },
          right: { kind: 'Integer', value: 4 },
        },
      });
      expect(result.records).toHaveLength(3);
      equivalent(original, result.program);
    },
  );

  it('folds unreachable bodies without removing them or executing conditions', () => {
    const original = program('if(1==0){print 2+3;}while(1==0){print 3*4;}');
    const result = optimize(original);
    expect(result.program.statements.map(({ kind }) => kind)).toEqual(['If', 'While']);
    expect(result.records.map(({ after }) => after.value)).toEqual([5, 12]);
    expect(equivalent(original, result.program).output).toEqual([]);
  });

  it('does not execute or transform an infinite loop', () => {
    const original = program('while(1==1){print 2+3;}');
    const result = optimize(original);
    expect(result.program.statements[0]).toMatchObject({
      kind: 'While',
      condition: { kind: 'Compare', operator: '==' },
      body: [{ kind: 'Print', value: { kind: 'Integer', value: 5 } }],
    });
    expect(result.records).toHaveLength(1);
    const limits = { maxSteps: 5, maxTrace: 5, maxOutput: 5 };
    expect(interpret(result.program, limits)).toEqual(interpret(original, limits));
  });

  it.each(['x+0', '0+x', 'x*0', '0*x', 'x*1', 'x-x', '-x'])(
    'does not simplify variable-dependent %s',
    (value) => {
      const original = program(`x=2;print ${value};`);
      const result = optimize(original);
      expect(result.program).toEqual(original);
      expect(result.records).toEqual([]);
      equivalent(original, result.program);
    },
  );

  it('does not propagate constants across assignments', () => {
    const original = program('x=1+2;y=x*2;x=x+1;print y;');
    const result = optimize(original);
    expect(result.records).toHaveLength(1);
    expect(result.program.statements[1]).toMatchObject({
      kind: 'Assign',
      name: 'y',
      value: { kind: 'Binary', left: { kind: 'Variable', name: 'x' } },
    });
    equivalent(original, result.program);
  });

  it('folds only factor in the actual canonical fixture and preserves all 24 trace events', () => {
    const source = readFileSync(new URL('../examples/main.astra', import.meta.url), 'utf8');
    const original = program(source);
    const result = optimize(original);
    expect(result.records).toHaveLength(1);
    expect(result.records[0]).toMatchObject({
      before: {
        kind: 'Binary',
        operator: '+',
        left: { kind: 'Integer', value: 2 },
        right: { kind: 'Integer', value: 2 },
      },
      after: { kind: 'Integer', value: 4 },
      rule: 'fold-add-i32',
    });
    expect(result.program.statements[1]).toMatchObject({
      kind: 'Assign',
      name: 'factor',
      value: { kind: 'Integer', value: 4 },
    });
    const actual = equivalent(original, result.program);
    expect(actual.output).toEqual([12, 10, 8, 6, 4, 2, 0]);
    expect(actual.variables).toEqual({ base: 3, factor: 4, energy: 0 });
    expect(actual.trace).toHaveLength(24);
  });
});

describe('T12: purity, spans and repeatability', () => {
  it('defines readonly result and record contracts', () => {
    expectTypeOf<OptimizationResult['program']>().toEqualTypeOf<Program>();
    expectTypeOf<OptimizationResult['records']>().toEqualTypeOf<readonly OptimizationRecord[]>();
    expectTypeOf<OptimizationRecord['after']['kind']>().toEqualTypeOf<'Integer'>();
  });

  it.each(['', '// empty', 'print 1;', 'x=1;print x;', 'if(1==1){}while(0>1){}'])(
    'returns a new Program and arrays even with no opportunities in %j',
    (source) => {
      const original = program(source);
      const result = optimize(original);
      expect(result.records).toEqual([]);
      expect(result.program).toEqual(original);
      expect(result.program).not.toBe(original);
      expect(result.program.statements).not.toBe(original.statements);
      equivalent(original, result.program);
    },
  );

  it('preserves deeply frozen input and shares no nodes/spans/arrays with it', () => {
    const original = program('x=2+3;if(x>0){print -(x+(1+2));}');
    const before = structuredClone(original);
    const originals = new Set<object>();
    function freeze(value: unknown): void {
      if (value !== null && typeof value === 'object') {
        originals.add(value);
        for (const child of Object.values(value)) freeze(child);
        Object.freeze(value);
      }
    }
    freeze(original);
    const result = optimize(original);
    function check(value: unknown): void {
      if (value !== null && typeof value === 'object') {
        expect(originals.has(value)).toBe(false);
        for (const child of Object.values(value)) check(child);
      }
    }
    check(result);
    expect(original).toEqual(before);
    equivalent(original, result.program);
  });

  it('preserves original UTF-16 spans through grouped unary and binary folds', () => {
    const source = '//😀\r\n\tprint -(2+3);';
    const original = program(source);
    const result = optimize(original);
    expect(result.program.span).toEqual(original.span);
    expect(result.program.statements[0]?.span).toEqual(original.statements[0]?.span);
    expect(result.records.map(({ span }) => span)).toEqual([
      { start: 14, end: 19, line: 2, column: 9 },
      { start: 13, end: 19, line: 2, column: 8 },
    ]);
    equivalent(original, result.program);
  });

  it('is deterministic, isolated between calls and idempotent after one pass', () => {
    const original = program('x=1+2;print x+(3*4);');
    const first = optimize(original);
    optimize(program('print 99*99;'));
    const repeated = optimize(original);
    expect(repeated).toEqual(first);
    expect(repeated.records).not.toBe(first.records);
    const second = optimize(first.program);
    expect(second.program).toEqual(first.program);
    expect(second.program).not.toBe(first.program);
    expect(second.records).toEqual([]);
    equivalent(original, second.program);
  });

  it.each([
    'print ' + '-'.repeat(128) + '1;',
    'print ' + Array<string>(129).fill('1').join('+') + ';',
    'print ' + '('.repeat(128) + '2+3' + ')'.repeat(128) + ';',
    'if(1==1){'.repeat(128) + 'print 2;' + '}'.repeat(128),
  ])('handles parser-approved nesting boundary %#', (source) => {
    const original = program(source);
    const result = optimize(original);
    equivalent(original, result.program);
    expect(optimize(result.program).records).toEqual([]);
  });
});
