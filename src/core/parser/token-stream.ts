import type { Diagnostic } from '../diagnostic';
import type { Token, TokenKind } from '../lexer/token';
import type { Span } from '../source-span';

const FIXED_LEXEMES: Readonly<Record<Exclude<TokenKind, 'IDENT' | 'INTEGER'>, string>> = {
  IF: 'if',
  WHILE: 'while',
  PRINT: 'print',
  ASSIGN: '=',
  PLUS: '+',
  MINUS: '-',
  STAR: '*',
  GT: '>',
  LT: '<',
  EQ: '==',
  LPAREN: '(',
  RPAREN: ')',
  LBRACE: '{',
  RBRACE: '}',
  SEMICOLON: ';',
  EOF: '',
};

function validPayload(token: Token): boolean {
  if (token.kind === 'IDENT') {
    return (
      /^[A-Za-z_][A-Za-z0-9_]*$/.test(token.lexeme) &&
      token.lexeme !== 'if' &&
      token.lexeme !== 'while' &&
      token.lexeme !== 'print'
    );
  }
  if (token.kind === 'INTEGER') {
    return (
      /^[0-9]+$/.test(token.lexeme) &&
      Number.isInteger(token.value) &&
      token.value >= 0 &&
      token.value <= 2147483647 &&
      token.value === Number(token.lexeme)
    );
  }
  return token.lexeme === FIXED_LEXEMES[token.kind];
}

export function endOfStreamSpan(tokens: readonly Token[]): Span {
  const last = tokens.at(-1);
  return last
    ? { ...last.span, start: last.span.end, column: last.span.column + last.lexeme.length }
    : { start: 0, end: 0, line: 1, column: 1 };
}

/** Check typed token payloads and ordering; no source text or filesystem is required. */
export function validateTokenStream(tokens: readonly Token[]): Diagnostic | undefined {
  let previousEnd = 0;
  for (const [index, token] of tokens.entries()) {
    const { start, end, line, column } = token.span;
    if (
      ![start, end, line, column].every(Number.isSafeInteger) ||
      start < previousEnd ||
      end < start ||
      line < 1 ||
      column < 1 ||
      end - start !== token.lexeme.length ||
      !validPayload(token) ||
      (token.kind === 'EOF' && index !== tokens.length - 1)
    ) {
      return {
        code: 'ASTRA-P001',
        phase: 'parse',
        span: token.span,
        message: 'Malformed token stream; use the complete tokens returned by tokenize.',
      };
    }
    previousEnd = end;
  }
  if (tokens.at(-1)?.kind !== 'EOF') {
    return {
      code: 'ASTRA-P001',
      phase: 'parse',
      span: endOfStreamSpan(tokens),
      message: 'Token stream must end with one EOF token.',
    };
  }
  return undefined;
}
