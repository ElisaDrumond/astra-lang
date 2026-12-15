import type { Diagnostic } from '../diagnostic';
import type { Result } from '../result';
import type { Span } from '../source-span';
import type { SimpleTokenKind, Token } from './token';

const MAX_SOURCE_UNITS = 100_000;
const MAX_INTEGER_LITERAL = 2_147_483_647;

const SYMBOLS: ReadonlyMap<string, SimpleTokenKind> = new Map([
  ['=', 'ASSIGN'],
  ['+', 'PLUS'],
  ['-', 'MINUS'],
  ['*', 'STAR'],
  ['>', 'GT'],
  ['<', 'LT'],
  ['(', 'LPAREN'],
  [')', 'RPAREN'],
  ['{', 'LBRACE'],
  ['}', 'RBRACE'],
  [';', 'SEMICOLON'],
]);

function identifierKind(lexeme: string): SimpleTokenKind {
  switch (lexeme) {
    case 'if':
      return 'IF';
    case 'while':
      return 'WHILE';
    case 'print':
      return 'PRINT';
    default:
      return 'IDENT';
  }
}

function failure(code: string, message: string, span?: Span): Result<readonly Token[]> {
  const diagnostic: Diagnostic = {
    code,
    message,
    phase: 'lex',
    ...(span ? { span } : {}),
  };
  return { ok: false, diagnostics: [diagnostic] };
}

/** Tokenize original source without parsing or executing it; stop at the first error. */
export function tokenize(source: string): Result<readonly Token[]> {
  if (source.length > MAX_SOURCE_UNITS) {
    return failure(
      'ASTRA-R003',
      `Source contains ${String(source.length)} UTF-16 units; reduce it to at most ${String(MAX_SOURCE_UNITS)}.`,
    );
  }

  const tokens: Token[] = [];
  let offset = 0;
  let line = 1;
  let column = 1;

  function advance(): void {
    const character = source.charAt(offset);
    offset += 1;
    if (character === '\r' || character === '\n') {
      if (character === '\r' && source.charAt(offset) === '\n') {
        offset += 1;
      }
      line += 1;
      column = 1;
    } else {
      column += 1;
    }
  }

  while (offset < source.length) {
    const character = source.charAt(offset);
    if (character === ' ' || character === '\t' || character === '\r' || character === '\n') {
      advance();
      continue;
    }
    if (source.startsWith('//', offset)) {
      while (offset < source.length && !/[\r\n]/.test(source.charAt(offset))) {
        advance();
      }
      continue;
    }

    const start = offset;
    const startLine = line;
    const startColumn = column;
    const span = (): Span => ({ start, end: offset, line: startLine, column: startColumn });

    if (/[A-Za-z_]/.test(character)) {
      do {
        advance();
      } while (/[A-Za-z0-9_]/.test(source.charAt(offset)));
      const lexeme = source.slice(start, offset);
      tokens.push({ kind: identifierKind(lexeme), lexeme, span: span() });
    } else if (/[0-9]/.test(character)) {
      do {
        advance();
      } while (/[0-9]/.test(source.charAt(offset)));
      const lexeme = source.slice(start, offset);
      const value = Number(lexeme);
      if (value > MAX_INTEGER_LITERAL) {
        return failure(
          'ASTRA-L002',
          'Integer literal is out of range; use a value from 0 to 2147483647.',
          span(),
        );
      }
      tokens.push({ kind: 'INTEGER', lexeme, span: span(), value });
    } else if (source.startsWith('==', offset)) {
      advance();
      advance();
      tokens.push({ kind: 'EQ', lexeme: '==', span: span() });
    } else {
      const kind = SYMBOLS.get(character);
      if (kind === undefined) {
        // Highlight one full Unicode character while retaining UTF-16 offsets.
        const unexpected = String.fromCodePoint(source.codePointAt(offset) ?? 0);
        return failure(
          'ASTRA-L001',
          `Unexpected character ${JSON.stringify(unexpected)}; remove it or use an Astra token.`,
          { ...span(), end: offset + unexpected.length },
        );
      }
      advance();
      tokens.push({ kind, lexeme: character, span: span() });
    }
  }

  tokens.push({ kind: 'EOF', lexeme: '', span: { start: offset, end: offset, line, column } });
  return { ok: true, value: tokens };
}
