import type { Binary, Expression, Integer, Program, Statement, Unary } from '../ast/nodes';
import { addI32, multiplyI32, negateI32, subtractI32 } from '../i32';
import type { OptimizationRecord, OptimizationResult, OptimizationRule } from './optimization';

/** Pure bottom-up folding of a typed, depth-bounded Program; never executes control flow. */
export function optimize(program: Program): OptimizationResult {
  const records: OptimizationRecord[] = [];

  function folded(before: Binary | Unary, value: number, rule: OptimizationRule): Integer {
    const after: Integer = { kind: 'Integer', value, span: { ...before.span } };
    records.push({ span: { ...before.span }, before, after, rule });
    return after;
  }

  function expression(node: Expression): Expression {
    const span = { ...node.span };
    switch (node.kind) {
      case 'Integer':
      case 'Variable':
        return { ...node, span };
      case 'Unary': {
        const operand = expression(node.operand);
        const before: Unary = { ...node, span, operand };
        return operand.kind === 'Integer'
          ? folded(before, negateI32(operand.value), 'fold-negate-i32')
          : before;
      }
      case 'Binary': {
        const left = expression(node.left);
        const right = expression(node.right);
        const before: Binary = { ...node, span, left, right };
        if (left.kind !== 'Integer' || right.kind !== 'Integer') return before;
        switch (node.operator) {
          case '+':
            return folded(before, addI32(left.value, right.value), 'fold-add-i32');
          case '-':
            return folded(before, subtractI32(left.value, right.value), 'fold-subtract-i32');
          case '*':
            return folded(before, multiplyI32(left.value, right.value), 'fold-multiply-i32');
        }
      }
    }
  }

  function statement(node: Statement): Statement {
    const span = { ...node.span };
    switch (node.kind) {
      case 'Assign':
      case 'Print':
        return { ...node, span, value: expression(node.value) };
      case 'If':
      case 'While': {
        const condition = {
          ...node.condition,
          span: { ...node.condition.span },
          left: expression(node.condition.left),
          right: expression(node.condition.right),
        };
        const body = node.body.map(statement);
        return { ...node, span, condition, body };
      }
    }
  }

  return {
    program: {
      ...program,
      span: { ...program.span },
      statements: program.statements.map(statement),
    },
    records,
  };
}
