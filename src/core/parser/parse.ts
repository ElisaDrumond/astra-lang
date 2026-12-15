import type { AstNode, Compare, Expression, Program, Statement } from '../ast/nodes';
import type { Diagnostic } from '../diagnostic';
import type { Token, TokenKind } from '../lexer/token';
import type { Result } from '../result';
import type { Span } from '../source-span';
import { endOfStreamSpan, validateTokenStream } from './token-stream';

const MAX_NESTING = 128;

class ParseFailure extends Error {
  constructor(readonly diagnostic: Diagnostic) {
    super(diagnostic.message);
  }
}

function fail(code: string, message: string, span: Span): never {
  throw new ParseFailure({ code, message, span, phase: 'parse' });
}

function covering(first: Span, last: Span): Span {
  return { ...first, end: last.end };
}

class Parser {
  private cursor = 0;
  private nesting = 0;
  private readonly depths = new WeakMap<AstNode, number>();

  constructor(private readonly tokens: readonly Token[]) {}

  private current(): Token {
    const token = this.tokens[this.cursor];
    if (!token) {
      return fail(
        'ASTRA-P001',
        'Expected a token before the end of the stream.',
        endOfStreamSpan(this.tokens),
      );
    }
    return token;
  }

  private take(kind: TokenKind, message: string): Token {
    const token = this.current();
    if (token.kind !== kind) {
      fail(kind === 'SEMICOLON' ? 'ASTRA-P002' : 'ASTRA-P001', message, token.span);
    }
    this.cursor += 1;
    return token;
  }

  private nested<T>(start: Span, action: () => T): T {
    this.nesting += 1;
    if (this.nesting > MAX_NESTING) {
      fail('ASTRA-R003', 'Syntax nesting exceeds 128 levels; simplify the nested syntax.', start);
    }
    try {
      return action();
    } finally {
      this.nesting -= 1;
    }
  }

  private depth(node: AstNode): number {
    return this.depths.get(node) ?? 0;
  }

  private remember<T extends AstNode>(node: T, depth: number): T {
    if (depth > MAX_NESTING) {
      fail(
        'ASTRA-R003',
        'AST nesting exceeds 128 levels; split the expression or control structure.',
        node.span,
      );
    }
    this.depths.set(node, depth);
    return node;
  }

  run(): Program {
    const streamError = validateTokenStream(this.tokens);
    if (streamError) throw new ParseFailure(streamError);
    const start = this.current().span;
    const statements: Statement[] = [];
    while (this.current().kind !== 'EOF') {
      statements.push(this.statement());
    }
    const eof = this.take('EOF', 'Expected the end of the program.');
    return { kind: 'Program', statements, span: covering(start, eof.span) };
  }

  private statement(): Statement {
    const start = this.current();
    if (start.kind === 'IDENT' || start.kind === 'PRINT') {
      this.cursor += 1;
      if (start.kind === 'IDENT') {
        this.take('ASSIGN', 'Expected "=" after the assignment variable.');
      }
      const value = this.expression();
      const end = this.take('SEMICOLON', 'Expected ";" after the assignment or print expression.');
      return this.remember(
        start.kind === 'IDENT'
          ? { kind: 'Assign', name: start.lexeme, value, span: covering(start.span, end.span) }
          : { kind: 'Print', value, span: covering(start.span, end.span) },
        this.depth(value),
      );
    }
    if (start.kind === 'IF' || start.kind === 'WHILE') {
      this.cursor += 1;
      const open = this.take('LPAREN', 'Expected "(" before the comparison condition.');
      const condition = this.nested(open.span, () => {
        const comparison = this.condition();
        this.take('RPAREN', 'Expected ")" after exactly one comparison.');
        return comparison;
      });
      const brace = this.take('LBRACE', 'Expected "{" to begin the control body.');
      return this.nested(brace.span, () => {
        const body: Statement[] = [];
        let depth = this.depth(condition);
        while (this.current().kind !== 'RBRACE') {
          if (this.current().kind === 'EOF') {
            fail(
              'ASTRA-P001',
              'Expected "}" to close the control body before EOF.',
              this.current().span,
            );
          }
          const child = this.statement();
          body.push(child);
          depth = Math.max(depth, this.depth(child));
        }
        const end = this.take('RBRACE', 'Expected "}" to close the control body.');
        return this.remember(
          {
            kind: start.kind === 'IF' ? 'If' : 'While',
            condition,
            body,
            span: covering(start.span, end.span),
          },
          depth + 1,
        );
      });
    }
    return fail('ASTRA-P001', 'Expected an assignment, print, if or while statement.', start.span);
  }

  private condition(): Compare {
    const left = this.expression();
    const operator = this.current();
    if (operator.kind !== 'GT' && operator.kind !== 'LT' && operator.kind !== 'EQ') {
      fail('ASTRA-P001', 'Expected one comparison operator: ">", "<" or "==".', operator.span);
    }
    this.cursor += 1;
    const right = this.expression();
    return this.remember(
      {
        kind: 'Compare',
        operator: operator.kind === 'GT' ? '>' : operator.kind === 'LT' ? '<' : '==',
        left,
        right,
        span: covering(left.span, right.span),
      },
      Math.max(this.depth(left), this.depth(right)),
    );
  }

  private expression(): Expression {
    let left = this.term();
    while (this.current().kind === 'PLUS' || this.current().kind === 'MINUS') {
      const operator = this.current().kind === 'PLUS' ? '+' : '-';
      this.cursor += 1;
      const right = this.term();
      left = this.remember(
        { kind: 'Binary', operator, left, right, span: covering(left.span, right.span) },
        1 + Math.max(this.depth(left), this.depth(right)),
      );
    }
    return left;
  }

  private term(): Expression {
    let left = this.unary();
    while (this.current().kind === 'STAR') {
      this.cursor += 1;
      const right = this.unary();
      left = this.remember(
        { kind: 'Binary', operator: '*', left, right, span: covering(left.span, right.span) },
        1 + Math.max(this.depth(left), this.depth(right)),
      );
    }
    return left;
  }

  private unary(): Expression {
    const token = this.current();
    if (token.kind === 'MINUS') {
      this.cursor += 1;
      return this.nested(token.span, () => {
        const operand = this.unary();
        return this.remember(
          { kind: 'Unary', operator: '-', operand, span: covering(token.span, operand.span) },
          1 + this.depth(operand),
        );
      });
    }
    if (token.kind === 'LPAREN') {
      this.cursor += 1;
      return this.nested(token.span, () => {
        const value = this.expression();
        const end = this.take('RPAREN', 'Expected ")" to close the arithmetic expression.');
        return this.remember({ ...value, span: covering(token.span, end.span) }, this.depth(value));
      });
    }
    if (token.kind === 'INTEGER') {
      this.cursor += 1;
      return { kind: 'Integer', value: token.value, span: token.span };
    }
    if (token.kind === 'IDENT') {
      this.cursor += 1;
      return { kind: 'Variable', name: token.lexeme, span: token.span };
    }
    return fail(
      'ASTRA-P001',
      'Expected an integer, variable, unary minus or parenthesized arithmetic expression.',
      token.span,
    );
  }
}

export function parse(tokens: readonly Token[]): Result<Program> {
  try {
    return { ok: true, value: new Parser(tokens).run() };
  } catch (error) {
    if (error instanceof ParseFailure) {
      return { ok: false, diagnostics: [error.diagnostic] };
    }
    throw error;
  }
}
