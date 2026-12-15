import type { Span } from '../source-span';

type Located = { readonly span: Span };

export type Program = Located & {
  readonly kind: 'Program';
  readonly statements: readonly Statement[];
};

export type Assign = Located & {
  readonly kind: 'Assign';
  readonly name: string;
  readonly value: Expression;
};

export type Print = Located & { readonly kind: 'Print'; readonly value: Expression };

export type If = Located & {
  readonly kind: 'If';
  readonly condition: Compare;
  readonly body: readonly Statement[];
};

export type While = Located & {
  readonly kind: 'While';
  readonly condition: Compare;
  readonly body: readonly Statement[];
};

export type Integer = Located & { readonly kind: 'Integer'; readonly value: number };
export type Variable = Located & { readonly kind: 'Variable'; readonly name: string };

export type Unary = Located & {
  readonly kind: 'Unary';
  readonly operator: '-';
  readonly operand: Expression;
};

export type Binary = Located & {
  readonly kind: 'Binary';
  readonly operator: '+' | '-' | '*';
  readonly left: Expression;
  readonly right: Expression;
};

export type Compare = Located & {
  readonly kind: 'Compare';
  readonly operator: '>' | '<' | '==';
  readonly left: Expression;
  readonly right: Expression;
};

export type Expression = Integer | Variable | Unary | Binary;
export type Statement = Assign | Print | If | While;
export type AstNode = Program | Statement | Expression | Compare;
