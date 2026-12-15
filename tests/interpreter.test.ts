import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import type { Program } from '../src/core/ast/nodes';
import type { Execution, Limits, TraceEvent } from '../src/core/interpreter/execution';
import { DEFAULT_LIMITS, MAX_SNAPSHOT_UNITS } from '../src/core/interpreter/execution';
import { interpret } from '../src/core/interpreter/interpret';
import { tokenize } from '../src/core/lexer/tokenize';
import { parse } from '../src/core/parser/parse';
import { validate } from '../src/core/semantic/validate';
import type { Span } from '../src/core/source-span';

function program(source: string): Program {
  const tokens = tokenize(source);
  if (!tokens.ok) throw new Error(JSON.stringify(tokens.diagnostics));
  const ast = parse(tokens.value);
  if (!ast.ok) throw new Error(JSON.stringify(ast.diagnostics));
  return ast.value;
}

function execute(source: string, limits: Limits = DEFAULT_LIMITS): Execution {
  const validation = validate(program(source));
  if (!validation.ok) throw new Error(JSON.stringify(validation.diagnostics));
  const result = interpret(validation.value, limits);
  if (!result.ok) throw new Error(JSON.stringify(result.diagnostics));
  return result.value;
}

function failure(ast: Program, limits: Limits = DEFAULT_LIMITS) {
  const result = interpret(ast, limits);
  if (result.ok) throw new Error('Expected execution to fail.');
  expect(result).not.toHaveProperty('value');
  expect(result.diagnostics).toHaveLength(1);
  const diagnostic = result.diagnostics[0];
  if (!diagnostic) throw new Error('Expected one diagnostic.');
  expect(diagnostic.phase).toBe('runtime');
  expect(diagnostic.message.length).toBeGreaterThan(0);
  return diagnostic;
}

describe('T03 numerical execution and T10 i32 semantics', () => {
  it.each([
    ['2+3*4', 14],
    ['(2+3)*4', 20],
    ['8-3-2', 3],
    ['-2*3', -6],
    ['2*-3', -6],
    ['--2', 2],
    ['2147483647+1', -2147483648],
    ['-2147483647-2', 2147483647],
    ['65536*65536', 0],
    ['2147483647*2147483647', 1],
    ['2147483647*3', 2147483645],
    ['-(-2147483647-1)', -2147483648],
    ['(-2147483647-1)*(-1)', -2147483648],
    ['0-0', 0],
  ])('executes print %s through the actual frontend', (expression, expected) => {
    expect(execute(`print ${expression};`).output).toEqual([expected]);
  });

  it.each([
    ['-1<0', true],
    ['-1>0', false],
    ['2147483647+1<0', true],
    ['-2147483647-1>2147483647', false],
    ['-1==-1', true],
    ['1==2', false],
  ])('compares signed values in %s', (condition, expected) => {
    const result = execute(`if(${condition}){print 1;}`);
    expect(result.output).toEqual(expected ? [1] : []);
    expect(result.trace[0]).toMatchObject({ kind: 'condition', condition: expected, step: 1 });
  });
});

describe('T07 execution and global storage', () => {
  it('evaluates the assignment RHS before updating the variable', () => {
    const result = execute('x=1;x=x+1;x=x*x;print x;');
    expect(result.output).toEqual([4]);
    expect(result.variables).toEqual({ x: 4 });
  });

  it('executes nested control structures and keeps a shared global environment', () => {
    const result = execute(
      'x=2;total=0;while(x>0){y=2;while(y>0){if(y==1){total=total+x;}y=y-1;}x=x-1;}print total;',
    );
    expect(result.output).toEqual([3]);
    expect(result.variables).toEqual({ x: 0, total: 3, y: 0 });
  });

  it('keeps variables created in executed bodies in final runtime storage', () => {
    expect(execute('if(1==1){x=2;}').variables).toEqual({ x: 2 });
    expect(execute('while(0>1){x=2;}').variables).toEqual({});
  });

  it('records false conditions without executing their bodies', () => {
    const result = execute('while(0>1){print 1;} if(1==0){x=1;}');
    expect(result.output).toEqual([]);
    expect(result.variables).toEqual({});
    expect(result.trace.map(({ kind, condition }) => [kind, condition])).toEqual([
      ['condition', false],
      ['condition', false],
    ]);
  });

  it('records empty blocks and still bounds a true empty loop', () => {
    expect(execute('if(1==1){}').trace).toHaveLength(1);
    expect(failure(program('while(1==1){}'), { ...DEFAULT_LIMITS, maxSteps: 5 }).code).toBe(
      'ASTRA-R001',
    );
  });

  it.each(['constructor', '__proto__', 'toString', 'hasOwnProperty', 'int', 'class'])(
    'stores %s safely in every snapshot',
    (name) => {
      const result = execute(`${name}=1;${name}=${name}+1;print ${name};`);
      expect(result.output).toEqual([2]);
      expect(result.variables[name]).toBe(2);
      expect(Object.getPrototypeOf(result.variables)).toBeNull();
      expect(Object.hasOwn(result.variables, name)).toBe(true);
      expect(result.trace[0]?.variables[name]).toBe(1);
      expect(Object.getPrototypeOf(result.trace[0]?.variables)).toBeNull();
    },
  );

  it('completes empty programs with zero budgets', () => {
    const result = execute('// empty', { maxSteps: 0, maxOutput: 0, maxTrace: 0 });
    expect(result).toEqual({ output: [], variables: {}, trace: [] });
  });
});

describe('T08 canonical output and T09 complete trace', () => {
  it('produces the exact canonical output, final state and all 24 events', () => {
    const source = readFileSync(new URL('../examples/main.astra', import.meta.url), 'utf8');
    const result = execute(source);
    const lines = source.split('\n');
    function span(line: number, text: string): Span {
      const content = lines[line - 1];
      if (content === undefined) throw new Error('Missing fixture line.');
      const localStart = content.indexOf(text);
      if (localStart < 0) throw new Error('Missing fixture statement.');
      const start =
        lines.slice(0, line - 1).reduce((sum, previous) => sum + previous.length + 1, 0) +
        localStart;
      return { start, end: start + text.length, line, column: localStart + 1 };
    }
    const expected: TraceEvent[] = [];
    const append = (event: Omit<TraceEvent, 'step'>) =>
      expected.push({ ...event, step: expected.length + 1 });
    const state = (energy: number) => ({ base: 3, factor: 4, energy });
    append({
      kind: 'assign',
      name: 'base',
      value: 3,
      variables: { base: 3 },
      span: span(1, 'base = 3;'),
    });
    append({
      kind: 'assign',
      name: 'factor',
      value: 4,
      variables: { base: 3, factor: 4 },
      span: span(2, 'factor = 2 + 2;'),
    });
    append({
      kind: 'assign',
      name: 'energy',
      value: 12,
      variables: state(12),
      span: span(3, 'energy = base * factor;'),
    });
    for (const energy of [12, 10, 8, 6, 4, 2]) {
      append({
        kind: 'condition',
        condition: true,
        variables: state(energy),
        span: span(4, 'energy > 0'),
      });
      append({
        kind: 'print',
        output: energy,
        variables: state(energy),
        span: span(5, 'print energy;'),
      });
      append({
        kind: 'assign',
        name: 'energy',
        value: energy - 2,
        variables: state(energy - 2),
        span: span(6, 'energy = energy - 2;'),
      });
    }
    append({
      kind: 'condition',
      condition: false,
      variables: state(0),
      span: span(4, 'energy > 0'),
    });
    append({
      kind: 'condition',
      condition: true,
      variables: state(0),
      span: span(8, 'energy == 0'),
    });
    append({ kind: 'print', output: 0, variables: state(0), span: span(9, 'print 0;') });
    expect(result.output).toEqual([12, 10, 8, 6, 4, 2, 0]);
    expect(result.variables).toEqual(state(0));
    expect(result.trace).toEqual(expected);
    expect(result.trace).toHaveLength(24);
  });

  it('returns independent, frozen snapshots, trace fields, spans and arrays', () => {
    const ast = program('x=1;print x;x=2;print x;');
    const original = structuredClone(ast);
    const result = interpret(ast);
    if (!result.ok) throw new Error('Expected successful execution.');
    const { value } = result;
    expect(value.trace.map((event) => event.variables.x)).toEqual([1, 1, 2, 2]);
    expect(value.trace[0]?.variables).not.toBe(value.trace[1]?.variables);
    expect(value.trace.at(-1)?.variables).not.toBe(value.variables);
    for (const event of value.trace) {
      expect(Object.isFrozen(event)).toBe(true);
      expect(Object.isFrozen(event.span)).toBe(true);
      expect(Object.isFrozen(event.variables)).toBe(true);
      expect(Reflect.set(event.variables, 'x', 99)).toBe(false);
    }
    expect(Object.isFrozen(value)).toBe(true);
    expect(Object.isFrozen(value.output)).toBe(true);
    expect(Object.isFrozen(value.trace)).toBe(true);
    expect(Object.isFrozen(value.variables)).toBe(true);
    expect(ast).toEqual(original);
    expect(interpret(ast)).toEqual(result);
    expect(value.trace[0]?.variables.x).toBe(1);
    expect(execute('y=3;').variables).toEqual({ y: 3 });
    expect(execute('').variables).toEqual({});
    expect(Reflect.set(ast.statements[0]?.span ?? {}, 'start', 99)).toBe(true);
    expect(value.trace[0]?.span.start).toBe(0);
  });

  it('preserves a deeply frozen original AST and does not leak state after a failed run', () => {
    const ast = program('x=1;while(x<3){x=x+1;}print x;');
    function freeze(value: unknown): void {
      if (value !== null && typeof value === 'object') {
        for (const child of Object.values(value)) freeze(child);
        Object.freeze(value);
      }
    }
    freeze(ast);
    failure(ast, { ...DEFAULT_LIMITS, maxSteps: 1 });
    const result = interpret(ast);
    expect(result).toMatchObject({ ok: true, value: { output: [3], variables: { x: 3 } } });
  });

  it('preserves CRLF and tab source spans for print and comparison events', () => {
    const result = execute('x=0;\r\n\twhile(x<0){}\r\n\tprint x;');
    expect(result.trace[1]?.span).toEqual({ start: 13, end: 16, line: 2, column: 8 });
    expect(result.trace[2]?.span).toEqual({ start: 22, end: 30, line: 3, column: 2 });
  });
});

describe('T11 execution budgets and explicit contracts', () => {
  it('exposes the documented, immutable default limits', () => {
    expect(DEFAULT_LIMITS).toEqual({ maxSteps: 100000, maxOutput: 10000, maxTrace: 100000 });
    expect(Object.isFrozen(DEFAULT_LIMITS)).toBe(true);
  });

  it.each(['maxSteps', 'maxTrace'] as const)('allows completion exactly at %s', (budget) => {
    const source = 'x=1;while(x>0){x=x-1;}print x;';
    expect(execute(source, { ...DEFAULT_LIMITS, [budget]: 5 }).trace).toHaveLength(5);
    expect(failure(program(source), { ...DEFAULT_LIMITS, [budget]: 4 })).toMatchObject({
      code: 'ASTRA-R001',
      span: { start: 22, end: 30, line: 1, column: 23 },
    });
  });

  it('counts false loop-exit conditions toward both steps and trace', () => {
    const ast = program('x=0;while(x>0){}');
    for (const budget of ['maxSteps', 'maxTrace'] as const) {
      expect(interpret(ast, { ...DEFAULT_LIMITS, [budget]: 2 })).toMatchObject({ ok: true });
      expect(failure(ast, { ...DEFAULT_LIMITS, [budget]: 1 })).toMatchObject({
        code: 'ASTRA-R001',
        span: { start: 10, end: 13, line: 1, column: 11 },
      });
    }
  });

  it('allows exact output capacity and rejects the next print without partial success', () => {
    expect(execute('print 1;print 2;', { ...DEFAULT_LIMITS, maxOutput: 2 }).output).toEqual([1, 2]);
    expect(failure(program('print 1;print 2;'), { ...DEFAULT_LIMITS, maxOutput: 1 })).toMatchObject(
      {
        code: 'ASTRA-R001',
        span: { start: 8, end: 16, line: 1, column: 9 },
      },
    );
    expect(execute('x=1;', { ...DEFAULT_LIMITS, maxOutput: 0 }).output).toEqual([]);
    expect(failure(program('print 1;'), { ...DEFAULT_LIMITS, maxOutput: 0 }).code).toBe(
      'ASTRA-R001',
    );
  });

  it('allows exactly the default output capacity', () => {
    const result = execute('x=10000;while(x>0){print x;x=x-1;}');
    expect(result.output).toHaveLength(10000);
    expect(result.output.at(-1)).toBe(1);
  });

  it('bounds infinite loops with defaults and independently configured budgets', () => {
    const ast = program('while(1==1){}');
    expect(failure(ast).code).toBe('ASTRA-R001');
    expect(failure(ast, { ...DEFAULT_LIMITS, maxSteps: 3 }).message).toContain('Step');
    expect(failure(ast, { ...DEFAULT_LIMITS, maxTrace: 3 }).message).toContain('Trace');
    expect(
      failure(program('while(1==1){print 0;}'), { ...DEFAULT_LIMITS, maxOutput: 3 }).message,
    ).toContain('Output');
  });

  it.each(['maxSteps', 'maxTrace'] as const)('rejects the first event with zero %s', (budget) => {
    expect(failure(program('x=1;'), { ...DEFAULT_LIMITS, [budget]: 0 })).toMatchObject({
      code: 'ASTRA-R001',
      span: { start: 0, end: 4, line: 1, column: 1 },
    });
  });

  it.each(['maxSteps', 'maxOutput', 'maxTrace'] as const)(
    'rejects invalid values for %s',
    (budget) => {
      for (const value of [-1, 0.5, Number.NaN, Infinity, -Infinity, Number.MAX_SAFE_INTEGER + 1]) {
        expect(failure(program(''), { ...DEFAULT_LIMITS, [budget]: value }).code).toBe(
          'ASTRA-R004',
        );
      }
    },
  );

  it('rejects malformed JavaScript limit arguments explicitly', () => {
    // @ts-expect-error Deliberately exercise the JavaScript caller contract.
    expect(interpret(program(''), null)).toMatchObject({
      ok: false,
      diagnostics: [{ code: 'ASTRA-R004' }],
    });
    // @ts-expect-error Deliberately exercise the JavaScript caller contract.
    expect(interpret(program(''), { maxSteps: 1 })).toMatchObject({
      ok: false,
      diagnostics: [{ code: 'ASTRA-R004' }],
    });
  });

  it('revalidates before execution and explicitly reports violations of the semantic boundary', () => {
    expect(failure(program('print missing;'))).toMatchObject({
      code: 'ASTRA-R005',
      span: { start: 6, end: 13, line: 1, column: 7 },
    });
    expect(failure(program('if(1==0){print missing;}')).code).toBe('ASTRA-R005');
    const ast = program('x=1;print x;');
    expect(validate(ast).ok).toBe(true);
    const print = ast.statements[1];
    if (print?.kind !== 'Print' || print.value.kind !== 'Variable')
      throw new Error('Expected Variable.');
    Reflect.set(print.value, 'name', 'missing');
    expect(failure(ast).code).toBe('ASTRA-R005');
  });

  it('allows completion exactly at the cumulative snapshot budget', () => {
    expect(MAX_SNAPSHOT_UNITS).toBe(1000000);
    const declarations = Array.from({ length: 100 }, (_, index) => `v${String(index)}=0;`).join('');
    const safe = execute(declarations + 'print 0;'.repeat(9849));
    const cost =
      safe.trace.reduce((sum, event) => sum + 1 + Object.keys(event.variables).length, 0) +
      1 +
      Object.keys(safe.variables).length;
    expect(cost).toBe(MAX_SNAPSHOT_UNITS);
  });

  it('counts the independently retained final snapshot against the memory budget', () => {
    const declarations = Array.from({ length: 100 }, (_, index) => `v${String(index)}=0;`).join('');
    const ast = program(declarations + 'print 0;'.repeat(9850));
    const finalFailure = failure(ast);
    expect(finalFailure.code).toBe('ASTRA-R001');
    expect(finalFailure.message).toContain('snapshot');
    expect(finalFailure.span).toEqual(ast.span);
  });

  it('checks cumulative snapshot cost before allocating another event snapshot', () => {
    const declarations = Array.from({ length: 100 }, (_, index) => `v${String(index)}=0;`).join('');
    const eventFailure = failure(program(declarations + 'print 0;'.repeat(9851)));
    expect(eventFailure.code).toBe('ASTRA-R001');
    expect(eventFailure.message).toContain('snapshot');
    expect(eventFailure.span?.start).toBe(declarations.length + 9850 * 8);
  });
});
