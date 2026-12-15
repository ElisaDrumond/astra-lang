import type { Binary, Integer, Program, Unary } from '../ast/nodes';
import type { Span } from '../source-span';

export type OptimizationRule =
  | 'fold-add-i32'
  | 'fold-subtract-i32'
  | 'fold-multiply-i32'
  | 'fold-negate-i32';

export type OptimizationRecord = {
  readonly span: Span;
  readonly before: Binary | Unary;
  readonly after: Integer;
  readonly rule: OptimizationRule;
};

export type OptimizationResult = {
  readonly program: Program;
  readonly records: readonly OptimizationRecord[];
};
