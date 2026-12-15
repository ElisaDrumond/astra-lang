import type { Span } from '../source-span';

export type SimpleTokenKind =
  | 'IDENT'
  | 'IF'
  | 'WHILE'
  | 'PRINT'
  | 'ASSIGN'
  | 'PLUS'
  | 'MINUS'
  | 'STAR'
  | 'GT'
  | 'LT'
  | 'EQ'
  | 'LPAREN'
  | 'RPAREN'
  | 'LBRACE'
  | 'RBRACE'
  | 'SEMICOLON'
  | 'EOF';

type TokenSource = {
  readonly lexeme: string;
  readonly span: Span;
};

export type Token = TokenSource &
  ({ readonly kind: SimpleTokenKind } | { readonly kind: 'INTEGER'; readonly value: number });

export type TokenKind = Token['kind'];
