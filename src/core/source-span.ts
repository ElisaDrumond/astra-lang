/** UTF-16 offsets (end exclusive), with one-based starting line and column. */
export type Span = {
  readonly start: number;
  readonly end: number;
  readonly line: number;
  readonly column: number;
};
