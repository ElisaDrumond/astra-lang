import type { Compare, Expression, Program, Statement } from '../ast/nodes';
import type { Diagnostic } from '../diagnostic';
import type { Result } from '../result';

function expressionError(
  expression: Expression | Compare,
  assigned: ReadonlySet<string>,
): Diagnostic | undefined {
  switch (expression.kind) {
    case 'Integer':
      return undefined;
    case 'Variable':
      return assigned.has(expression.name)
        ? undefined
        : {
            code: 'ASTRA-S001',
            phase: 'semantic',
            message: `Variable "${expression.name}" is not definitely assigned; assign it before reading it.`,
            span: expression.span,
          };
    case 'Unary':
      return expressionError(expression.operand, assigned);
    case 'Binary':
    case 'Compare':
      return (
        expressionError(expression.left, assigned) ?? expressionError(expression.right, assigned)
      );
  }
}

function statementsError(
  statements: readonly Statement[],
  assigned: Set<string>,
): Diagnostic | undefined {
  for (const statement of statements) {
    switch (statement.kind) {
      case 'Assign': {
        const error = expressionError(statement.value, assigned);
        if (error) return error;
        assigned.add(statement.name);
        break;
      }
      case 'Print': {
        const error = expressionError(statement.value, assigned);
        if (error) return error;
        break;
      }
      case 'If':
      case 'While': {
        const error =
          expressionError(statement.condition, assigned) ??
          statementsError(statement.body, new Set(assigned));
        if (error) return error;
        break;
      }
    }
  }
  return undefined;
}

/** Validate a parser-produced Program without evaluating or mutating it. */
export function validate(program: Program): Result<Program> {
  const error = statementsError(program.statements, new Set());
  return error ? { ok: false, diagnostics: [error] } : { ok: true, value: program };
}
