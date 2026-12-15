import type { Span } from '../source-span';

export type Snapshot = Readonly<Record<string, number>>;

export type TraceEvent = {
  readonly step: number;
  readonly kind: 'assign' | 'print' | 'condition';
  readonly span: Span;
  readonly variables: Snapshot;
  readonly name?: string;
  readonly value?: number;
  readonly output?: number;
  readonly condition?: boolean;
};

export type Execution = {
  readonly output: readonly number[];
  readonly variables: Snapshot;
  readonly trace: readonly TraceEvent[];
};

export type Limits = {
  readonly maxSteps: number;
  readonly maxOutput: number;
  readonly maxTrace: number;
};

export const DEFAULT_LIMITS: Limits = Object.freeze({
  maxSteps: 100_000,
  maxOutput: 10_000,
  maxTrace: 100_000,
});

/** Each retained snapshot costs one record plus its number of variable entries. */
export const MAX_SNAPSHOT_UNITS = 1_000_000;
