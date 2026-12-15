import { readFileSync } from 'node:fs';
import { describe, expect, expectTypeOf, it } from 'vitest';
import type { Compare, Expression, Program, Statement } from '../src/core/ast/nodes';
import type { Token } from '../src/core/lexer/token';
import { tokenize } from '../src/core/lexer/tokenize';
import { parse } from '../src/core/parser/parse';

function lex(source: string): readonly Token[] {
  const result = tokenize(source);
  if (!result.ok) throw new Error(JSON.stringify(result.diagnostics));
  return result.value;
}

function program(source: string): Program {
  const result = parse(lex(source));
  if (!result.ok) throw new Error(JSON.stringify(result.diagnostics));
  return result.value;
}

function expression(source: string): Expression {
  const statement = program(`print ${source};`).statements[0];
  if (statement?.kind !== 'Print') throw new Error('Expected a Print statement.');
  return statement.value;
}

function errorOf(source: string) {
  const result = parse(lex(source));
  if (result.ok) throw new Error('Expected a syntax diagnostic.');
  expect(result.diagnostics).toHaveLength(1);
  expect(result).not.toHaveProperty('value');
  const diagnostic = result.diagnostics[0];
  if (!diagnostic) throw new Error('Expected one diagnostic.');
  expect(diagnostic.phase).toBe('parse');
  expect(diagnostic.message.length).toBeGreaterThan(0);
  return diagnostic;
}

const integer = (value: number) => ({ kind: 'Integer', value });
const binary = (operator: string, left: object, right: object) => ({
  kind: 'Binary',
  operator,
  left,
  right,
});
const unary = (operand: object) => ({ kind: 'Unary', operator: '-', operand });

describe('AST contracts and T03 structure', () => {
  it('keeps arrays readonly and comparison conditions outside arithmetic types', () => {
    expectTypeOf<Program['statements']>().toEqualTypeOf<readonly Statement[]>();
    expectTypeOf<Compare>().not.toExtend<Expression>();
    expectTypeOf<Compare['left']>().toEqualTypeOf<Expression>();
    expectTypeOf<Extract<Statement, { kind: 'If' }>['condition']>().toEqualTypeOf<Compare>();
  });

  it.each([
    ['2+3*4', binary('+', integer(2), binary('*', integer(3), integer(4)))],
    ['(2+3)*4', binary('*', binary('+', integer(2), integer(3)), integer(4))],
    ['8-3-2', binary('-', binary('-', integer(8), integer(3)), integer(2))],
    ['-2*3', binary('*', unary(integer(2)), integer(3))],
    ['2*3*4', binary('*', binary('*', integer(2), integer(3)), integer(4))],
    [
      '1+2-3+4',
      binary('+', binary('-', binary('+', integer(1), integer(2)), integer(3)), integer(4)),
    ],
    ['--(2+3)', unary(unary(binary('+', integer(2), integer(3))))],
    ['2*-3', binary('*', integer(2), unary(integer(3)))],
    ['-(2*3)+4', binary('+', unary(binary('*', integer(2), integer(3))), integer(4))],
  ])('groups %s without executing it', (source, expected) => {
    expect(expression(source)).toMatchObject(expected);
  });

  it('parses assignments, reassignment and variable reads without semantic validation', () => {
    expect(program('x=y; x=x+1; print x;').statements).toMatchObject([
      { kind: 'Assign', name: 'x', value: { kind: 'Variable', name: 'y' } },
      {
        kind: 'Assign',
        name: 'x',
        value: binary('+', { kind: 'Variable', name: 'x' }, integer(1)),
      },
      { kind: 'Print', value: { kind: 'Variable', name: 'x' } },
    ]);
  });

  it.each(['>', '<', '=='])('supports %s in nested if/while conditions', (operator) => {
    expect(program(`if (a+1 ${operator} -2) { while (b<3) {print b;} }`).statements).toMatchObject([
      {
        kind: 'If',
        condition: {
          kind: 'Compare',
          operator,
          left: binary('+', { kind: 'Variable', name: 'a' }, integer(1)),
          right: unary(integer(2)),
        },
        body: [
          {
            kind: 'While',
            condition: { kind: 'Compare', operator: '<' },
            body: [{ kind: 'Print' }],
          },
        ],
      },
    ]);
  });

  it('parses the canonical fixture through the real lexer', () => {
    const source = readFileSync(new URL('../examples/main.astra', import.meta.url), 'utf8');
    const ast = program(source);
    expect(ast.statements).toMatchObject([
      { kind: 'Assign', name: 'base', value: integer(3) },
      { kind: 'Assign', name: 'factor', value: binary('+', integer(2), integer(2)) },
      {
        kind: 'Assign',
        name: 'energy',
        value: binary(
          '*',
          { kind: 'Variable', name: 'base' },
          { kind: 'Variable', name: 'factor' },
        ),
      },
      {
        kind: 'While',
        condition: {
          kind: 'Compare',
          operator: '>',
          left: { kind: 'Variable', name: 'energy' },
          right: integer(0),
        },
        body: [
          { kind: 'Print', value: { kind: 'Variable', name: 'energy' } },
          {
            kind: 'Assign',
            name: 'energy',
            value: binary('-', { kind: 'Variable', name: 'energy' }, integer(2)),
          },
        ],
      },
      {
        kind: 'If',
        condition: { kind: 'Compare', operator: '==' },
        body: [{ kind: 'Print', value: integer(0) }],
      },
    ]);
    expect(ast.kind).toBe('Program');
    expect(ast.span).toEqual({ start: 0, end: source.length, line: 1, column: 1 });
  });

  it.each(['', ' \r\n// comment', 'if(1==1){}', 'while(1<0){}'])(
    'accepts empty program or body: %j',
    (source) => {
      const ast = program(source);
      if (ast.statements.length === 0) expect(ast.statements).toEqual([]);
      else expect(ast.statements[0]).toMatchObject({ body: [] });
    },
  );

  it('preserves original source spans, including grouped arithmetic and statement terminators', () => {
    const ast = program('\r\n\tx = -(2+3); // end\r\n');
    expect(ast.span).toEqual({ start: 3, end: 23, line: 2, column: 2 });
    expect(ast.statements[0]).toEqual({
      kind: 'Assign',
      name: 'x',
      span: { start: 3, end: 14, line: 2, column: 2 },
      value: {
        kind: 'Unary',
        operator: '-',
        span: { start: 7, end: 13, line: 2, column: 6 },
        operand: {
          kind: 'Binary',
          operator: '+',
          span: { start: 8, end: 13, line: 2, column: 7 },
          left: { kind: 'Integer', value: 2, span: { start: 9, end: 10, line: 2, column: 8 } },
          right: { kind: 'Integer', value: 3, span: { start: 11, end: 12, line: 2, column: 10 } },
        },
      },
    });
  });

  it('spans a control node through its closing brace and its comparison through both operands', () => {
    const ast = program('if (x < 2) {print x;}');
    expect(ast.statements[0]).toMatchObject({
      span: { start: 0, end: 21, line: 1, column: 1 },
      condition: { span: { start: 4, end: 9, line: 1, column: 5 } },
      body: [{ span: { start: 12, end: 20, line: 1, column: 13 } }],
    });
  });

  it('does not mutate tokens or share state between successful and failed calls', () => {
    const tokens = lex('x=(1+2);');
    const before = structuredClone(tokens);
    for (const token of tokens) {
      Object.freeze(token.span);
      Object.freeze(token);
    }
    Object.freeze(tokens);
    const first = parse(tokens);
    errorOf('print ;');
    expect(parse(tokens)).toEqual(first);
    expect(tokens).toEqual(before);
    expect(parse(tokens)).not.toBe(first);
    expect(program('').statements).toEqual([]);
  });
});

describe('T04 diagnostics', () => {
  it.each([
    ['x=1', 'ASTRA-P002', 3, 3],
    ['print 1', 'ASTRA-P002', 7, 7],
    ['x=1 print 2;', 'ASTRA-P002', 4, 9],
    ['if(1==1){print 1}', 'ASTRA-P002', 16, 17],
    ['print (1+2;', 'ASTRA-P001', 10, 11],
    ['if 1==1){}', 'ASTRA-P001', 3, 4],
    ['if(1==1 {}', 'ASTRA-P001', 8, 9],
    ['if(1==1) print 1;', 'ASTRA-P001', 9, 14],
    ['while(1<2){', 'ASTRA-P001', 11, 11],
    ['print ;', 'ASTRA-P001', 6, 7],
    ['x=;', 'ASTRA-P001', 2, 3],
    ['x=', 'ASTRA-P001', 2, 2],
    ['print (', 'ASTRA-P001', 7, 7],
    ['if(1){}', 'ASTRA-P001', 4, 5],
    ['if(1<2<3){}', 'ASTRA-P001', 6, 7],
    ['if(1==2==3){}', 'ASTRA-P001', 7, 9],
    ['print 1<2;', 'ASTRA-P002', 7, 8],
    ['if((1<2)){}', 'ASTRA-P001', 5, 6],
    ['1=2;', 'ASTRA-P001', 0, 1],
    ['(x)=2;', 'ASTRA-P001', 0, 1],
    ['{}', 'ASTRA-P001', 0, 1],
    [';', 'ASTRA-P001', 0, 1],
    ['}', 'ASTRA-P001', 0, 1],
    ['else {}', 'ASTRA-P001', 5, 6],
    ['print +1;', 'ASTRA-P001', 6, 7],
    ['print 1**2;', 'ASTRA-P001', 8, 9],
    ['if(1==1){};', 'ASTRA-P001', 10, 11],
  ])('rejects %j at the first syntax error', (source, code, start, end) => {
    expect(errorOf(source)).toMatchObject({
      code,
      span: { start, end, line: 1, column: start + 1 },
    });
  });

  it('reports EOF after comments with its original CRLF/tab position', () => {
    expect(errorOf('print 1\r\n\t//x')).toMatchObject({
      code: 'ASTRA-P002',
      span: { start: 13, end: 13, line: 2, column: 5 },
    });
  });

  it.each(
    (
      [
        [],
        lex('x=1;').slice(0, -1),
        [...lex(''), ...lex('x=1;')],
        [...lex(''), ...lex('')],
        [...lex('print 1;'), ...lex('print 2;')],
        lex('print 1;').map(
          (token): Token => (token.kind === 'INTEGER' ? { ...token, value: 2 } : token),
        ),
        lex('print 1;').map(
          (token): Token => (token.kind === 'INTEGER' ? { ...token, value: Number.NaN } : token),
        ),
        lex('if(1==1){}').map(
          (token): Token => (token.kind === 'IF' ? { ...token, kind: 'IDENT' } : token),
        ),
        lex('print 1;').map(
          (token): Token => (token.kind === 'PRINT' ? { ...token, lexeme: 'while' } : token),
        ),
        lex('x=1;').map(
          (token): Token =>
            token.kind === 'ASSIGN' ? { ...token, span: { ...token.span, start: 0 } } : token,
        ),
        lex('x=1;').map(
          (token): Token =>
            token.kind === 'IDENT' ? { ...token, span: { ...token.span, column: 0 } } : token,
        ),
        lex('print 1;').map(
          (token): Token => (token.kind === 'EOF' ? { ...token, lexeme: 'x' } : token),
        ),
        [
          {
            kind: 'INTEGER',
            value: -1,
            lexeme: '1',
            span: { start: 0, end: 1, line: 1, column: 1 },
          },
          ...lex(''),
        ],
      ] satisfies readonly (readonly Token[])[]
    ).map((tokens) => ({ tokens })),
  )('rejects malformed token stream %# without partial success', ({ tokens }) => {
    const result = parse(tokens);
    expect(result).toMatchObject({
      ok: false,
      diagnostics: [{ code: 'ASTRA-P001', phase: 'parse' }],
    });
    expect(result).not.toHaveProperty('value');
  });
});

describe('T11 parser nesting and stack safety', () => {
  it.each([127, 128])('accepts %i arithmetic parentheses', (depth) => {
    expect(expression('('.repeat(depth) + '1' + ')'.repeat(depth))).toMatchObject(integer(1));
  });
  it.each([127, 128])('accepts %i unary minus nodes', (depth) => {
    expect(program('x=' + '-'.repeat(depth) + '1;').statements).toHaveLength(1);
  });
  it.each([127, 128])('accepts %i nested control blocks', (depth) => {
    expect(program('if(1==1){'.repeat(depth) + '}'.repeat(depth)).statements).toHaveLength(1);
  });
  it.each(['+', '-', '*'])('accepts exactly 128 left-associated %s nodes', (operator) => {
    expect(expression(Array<string>(129).fill('1').join(operator)).kind).toBe('Binary');
  });
  it.each([
    ['parentheses', 'print ' + '('.repeat(129) + '1' + ')'.repeat(129) + ';'],
    ['unary', 'print ' + '-'.repeat(129) + '1;'],
    ['blocks', 'while(1<2){'.repeat(129) + '}'.repeat(129)],
    ['mixed syntax', 'if(1==1){print ' + '('.repeat(127) + '-1' + ')'.repeat(127) + ';}'],
    ['binary', 'print ' + Array<string>(130).fill('1').join('+') + ';'],
    ['mixed AST', 'if(1==1){print ' + Array<string>(129).fill('1').join('+') + ';}'],
    ['very deep parentheses', 'print ' + '('.repeat(10_000) + '1' + ')'.repeat(10_000) + ';'],
    ['very deep unary', 'print ' + '-'.repeat(10_000) + '1;'],
    ['very long arithmetic', 'print ' + Array<string>(20_000).fill('1').join('+') + ';'],
  ])('returns R003 for %s without stack overflow', (_name, source) => {
    expect(errorOf(source).code).toBe('ASTRA-R003');
  });

  it('reports the first disallowed syntax opener exactly', () => {
    expect(errorOf('print ' + '('.repeat(129) + '1' + ')'.repeat(129) + ';')).toMatchObject({
      code: 'ASTRA-R003',
      span: { start: 134, end: 135, line: 1, column: 135 },
    });
  });

  it('accepts combined syntax and AST depths exactly at the limit', () => {
    expect(
      program('if(1==1){print ' + '('.repeat(126) + '-1' + ')'.repeat(126) + ';}').statements,
    ).toHaveLength(1);
    expect(
      program('while(1<2){print ' + Array<string>(128).fill('1').join('+') + ';}').statements,
    ).toHaveLength(1);
  });

  it('accepts a large balanced tree and many sibling statements without counting width as depth', () => {
    let balanced = '1';
    for (let level = 0; level < 12; level += 1) balanced = `(${balanced}+${balanced})`;
    expect(expression(balanced).kind).toBe('Binary');
    expect(program('print 0;'.repeat(10_000)).statements).toHaveLength(10_000);
  });
});
