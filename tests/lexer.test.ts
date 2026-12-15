import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import type { Diagnostic } from '../src/core/diagnostic';
import type { Token } from '../src/core/lexer/token';
import { tokenize } from '../src/core/lexer/tokenize';

function tokensOf(source: string): readonly Token[] {
  const result = tokenize(source);
  if (!result.ok) {
    throw new Error(JSON.stringify(result.diagnostics));
  }
  return result.value;
}

function diagnosticOf(source: string): Diagnostic {
  const result = tokenize(source);
  if (result.ok) {
    throw new Error('Expected tokenization to fail.');
  }
  expect(result.diagnostics).toHaveLength(1);
  expect(result).not.toHaveProperty('value');
  const diagnostic = result.diagnostics[0];
  if (!diagnostic) {
    throw new Error('Expected a diagnostic.');
  }
  expect(diagnostic.phase).toBe('lex');
  expect(diagnostic.message.length).toBeGreaterThan(0);
  return diagnostic;
}

describe('T01: supported tokens', () => {
  it('recognizes every supported kind, original lexeme and integer value', () => {
    const tokens = tokensOf('name 42 if while print = + - * > < == ( ) { } ;');
    expect(tokens.map(({ kind, lexeme }) => [kind, lexeme])).toEqual([
      ['IDENT', 'name'],
      ['INTEGER', '42'],
      ['IF', 'if'],
      ['WHILE', 'while'],
      ['PRINT', 'print'],
      ['ASSIGN', '='],
      ['PLUS', '+'],
      ['MINUS', '-'],
      ['STAR', '*'],
      ['GT', '>'],
      ['LT', '<'],
      ['EQ', '=='],
      ['LPAREN', '('],
      ['RPAREN', ')'],
      ['LBRACE', '{'],
      ['RBRACE', '}'],
      ['SEMICOLON', ';'],
      ['EOF', ''],
    ]);
    expect(tokens[1]).toMatchObject({ kind: 'INTEGER', value: 42 });
    expect(tokens.filter((token) => token.kind !== 'INTEGER')).toSatisfy(
      (items: readonly Token[]) => items.every((token) => !('value' in token)),
    );
  });

  it('tokenizes the actual canonical fixture without executing it', () => {
    const source = readFileSync(new URL('../examples/main.astra', import.meta.url), 'utf8');
    const tokens = tokensOf(source);
    expect(tokens.map((token) => token.kind)).toEqual([
      'IDENT',
      'ASSIGN',
      'INTEGER',
      'SEMICOLON',
      'IDENT',
      'ASSIGN',
      'INTEGER',
      'PLUS',
      'INTEGER',
      'SEMICOLON',
      'IDENT',
      'ASSIGN',
      'IDENT',
      'STAR',
      'IDENT',
      'SEMICOLON',
      'WHILE',
      'LPAREN',
      'IDENT',
      'GT',
      'INTEGER',
      'RPAREN',
      'LBRACE',
      'PRINT',
      'IDENT',
      'SEMICOLON',
      'IDENT',
      'ASSIGN',
      'IDENT',
      'MINUS',
      'INTEGER',
      'SEMICOLON',
      'RBRACE',
      'IF',
      'LPAREN',
      'IDENT',
      'EQ',
      'INTEGER',
      'RPAREN',
      'LBRACE',
      'PRINT',
      'INTEGER',
      'SEMICOLON',
      'RBRACE',
      'EOF',
    ]);
    for (const token of tokens) {
      expect(source.slice(token.span.start, token.span.end)).toBe(token.lexeme);
    }
    expect(tokens[0]).toEqual({
      kind: 'IDENT',
      lexeme: 'base',
      span: { start: 0, end: 4, line: 1, column: 1 },
    });
    expect(tokens.find((token) => token.kind === 'WHILE')?.span).toMatchObject({
      line: 4,
      column: 1,
    });
    expect(tokens.at(-1)?.span).toEqual({
      start: source.length,
      end: source.length,
      line: 11,
      column: 1,
    });
  });

  it.each([
    'ifx',
    'while_loop',
    'print2',
    '_if',
    'If',
    'WHILE',
    'Print',
    'constructor',
    '__proto__',
    'int',
    'class',
    '_',
    'a0_Z',
  ])('keeps %s as an identifier', (source) => {
    expect(tokensOf(source)[0]).toEqual({
      kind: 'IDENT',
      lexeme: source,
      span: { start: 0, end: source.length, line: 1, column: 1 },
    });
  });

  it('recognizes adjacent keyword boundaries and digit/identifier boundaries', () => {
    expect(tokensOf('if(ifx)while{print;print2}123abc').map((token) => token.kind)).toEqual([
      'IF',
      'LPAREN',
      'IDENT',
      'RPAREN',
      'WHILE',
      'LBRACE',
      'PRINT',
      'SEMICOLON',
      'IDENT',
      'RBRACE',
      'INTEGER',
      'IDENT',
      'EOF',
    ]);
  });

  it.each([
    ['0', 0],
    ['2147483647', 2147483647],
    ['0000', 0],
    ['0002147483647', 2147483647],
    ['0'.repeat(1000) + '1', 1],
  ])('accepts decimal literal %s', (source, value) => {
    expect(tokensOf(source)[0]).toEqual({
      kind: 'INTEGER',
      value,
      lexeme: source,
      span: { start: 0, end: source.length, line: 1, column: 1 },
    });
  });

  it('keeps minus separate from integer literals', () => {
    expect(tokensOf('-2147483647--1').map((token) => token.kind)).toEqual([
      'MINUS',
      'INTEGER',
      'MINUS',
      'MINUS',
      'INTEGER',
      'EOF',
    ]);
    expect(tokensOf('-1')[1]).toMatchObject({ value: 1 });
  });

  it('matches equality before assignment, including adjacent operators', () => {
    expect(tokensOf('=====').map(({ kind, span }) => [kind, span])).toEqual([
      ['EQ', { start: 0, end: 2, line: 1, column: 1 }],
      ['EQ', { start: 2, end: 4, line: 1, column: 3 }],
      ['ASSIGN', { start: 4, end: 5, line: 1, column: 5 }],
      ['EOF', { start: 5, end: 5, line: 1, column: 6 }],
    ]);
  });
});

describe('T01: whitespace, comments and positions', () => {
  it.each([
    ['', 0, 1, 1],
    [' \t', 2, 1, 3],
    ['\n', 1, 2, 1],
    ['\r\n', 2, 2, 1],
    ['\r', 1, 2, 1],
    ['// last comment', 15, 1, 16],
    ['// ignored\r\n\t', 13, 2, 2],
  ])('returns only correctly positioned EOF for %j', (source, offset, line, column) => {
    expect(tokensOf(source)).toEqual([
      { kind: 'EOF', lexeme: '', span: { start: offset, end: offset, line, column } },
    ]);
  });

  it('counts LF, CRLF and lone CR as newlines and tabs as one column', () => {
    expect(tokensOf('a\n\tb\r\n  c\rd')).toEqual([
      { kind: 'IDENT', lexeme: 'a', span: { start: 0, end: 1, line: 1, column: 1 } },
      { kind: 'IDENT', lexeme: 'b', span: { start: 3, end: 4, line: 2, column: 2 } },
      { kind: 'IDENT', lexeme: 'c', span: { start: 8, end: 9, line: 3, column: 3 } },
      { kind: 'IDENT', lexeme: 'd', span: { start: 10, end: 11, line: 4, column: 1 } },
      { kind: 'EOF', lexeme: '', span: { start: 11, end: 11, line: 4, column: 2 } },
    ]);
  });

  it('ignores invalid characters inside comments and resumes after each newline', () => {
    expect(tokensOf('x// @ / 2147483648\r\nprint// ignored\ny').map((token) => token.kind)).toEqual(
      ['IDENT', 'PRINT', 'IDENT', 'EOF'],
    );
  });

  it('uses UTF-16 offsets and columns after supplementary characters in comments', () => {
    expect(tokensOf('//😀\t').at(-1)?.span).toEqual({
      start: 5,
      end: 5,
      line: 1,
      column: 6,
    });
    expect(tokensOf('//😀\r\nx')[0]?.span).toEqual({
      start: 6,
      end: 7,
      line: 2,
      column: 1,
    });
  });

  it('starts each call with a fresh position and token stream', () => {
    const first = tokensOf('x\n');
    diagnosticOf('@');
    expect(tokensOf('x\n')).toEqual(first);
    expect(tokensOf('')[0]?.span).toEqual({ start: 0, end: 0, line: 1, column: 1 });
  });
});

describe('T02: lexical diagnostics', () => {
  it.each(['@', '/', '!', '.', ',', ':', 'é', '\u00a0', '\v', '\f', '\u2028', '\u0000'])(
    'rejects unsupported character %j',
    (character) => {
      expect(diagnosticOf(`x\r\n\t${character} @`)).toMatchObject({
        code: 'ASTRA-L001',
        span: { start: 4, end: 5, line: 2, column: 2 },
      });
    },
  );

  it('highlights the full UTF-16 span of an unsupported supplementary character', () => {
    expect(diagnosticOf('//😀\r\n\t😀')).toMatchObject({
      code: 'ASTRA-L001',
      span: { start: 7, end: 9, line: 2, column: 2 },
    });
  });

  it.each(['2147483648', '0002147483648', '999999999999999999999999', '9'.repeat(1000)])(
    'rejects integer overflow with the full literal span',
    (literal) => {
      expect(diagnosticOf(`\n  ${literal}; @`)).toMatchObject({
        code: 'ASTRA-L002',
        span: { start: 3, end: 3 + literal.length, line: 2, column: 3 },
      });
    },
  );

  it('does not accept a negative out-of-range literal as a special case', () => {
    expect(diagnosticOf('-2147483648')).toMatchObject({
      code: 'ASTRA-L002',
      span: { start: 1, end: 11, line: 1, column: 2 },
    });
  });

  it('returns only the first diagnostic and never a partial successful token array', () => {
    expect(diagnosticOf('x = 1; @ 2147483648')).toMatchObject({
      code: 'ASTRA-L001',
      span: { start: 7, end: 8, line: 1, column: 8 },
    });
  });
});

describe('source size limit', () => {
  it.each([99_999, 100_000])('accepts %i UTF-16 units', (length) => {
    expect(tokensOf(' '.repeat(length))).toEqual([
      {
        kind: 'EOF',
        lexeme: '',
        span: { start: length, end: length, line: 1, column: length + 1 },
      },
    ]);
  });

  it('accepts a maximum-size integer lexeme with leading zeros', () => {
    expect(tokensOf('0'.repeat(99_990) + '2147483647')[0]).toMatchObject({
      kind: 'INTEGER',
      value: 2147483647,
      span: { start: 0, end: 100_000, line: 1, column: 1 },
    });
  });

  it.each([' '.repeat(100_001), '@' + ' '.repeat(100_000), '//' + '😀'.repeat(50_000)])(
    'rejects oversized source before scanning tokens',
    (source) => {
      const diagnostic = diagnosticOf(source);
      expect(diagnostic.code).toBe('ASTRA-R003');
      expect(diagnostic).not.toHaveProperty('span');
      expect(diagnostic.message).toContain('100000');
    },
  );
});
