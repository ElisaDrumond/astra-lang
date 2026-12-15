import type { Compare, Expression } from '../ast/nodes';
import { addI32, compareI32, multiplyI32, negateI32, subtractI32 } from '../i32';

export function evaluate(expression: Expression, environment: ReadonlyMap<string, number>): number {
  switch (expression.kind) {
    case 'Integer':
      return expression.value;
    case 'Variable': {
      const value = environment.get(expression.name);
      if (value === undefined)
        throw new Error('Validated variable is missing from the environment.');
      return value;
    }
    case 'Unary':
      return negateI32(evaluate(expression.operand, environment));
    case 'Binary': {
      const left = evaluate(expression.left, environment);
      const right = evaluate(expression.right, environment);
      switch (expression.operator) {
        case '+':
          return addI32(left, right);
        case '-':
          return subtractI32(left, right);
        case '*':
          return multiplyI32(left, right);
      }
    }
  }
}

export function evaluateCondition(
  condition: Compare,
  environment: ReadonlyMap<string, number>,
): boolean {
  const left = evaluate(condition.left, environment);
  const right = evaluate(condition.right, environment);
  return compareI32(condition.operator, left, right);
}
