# Internal API contracts

Normative v0.1 design; implementation pending. All APIs are platform-independent except assembly and host adapters. Use strict TypeScript and readonly data.

```ts
type Span = { start: number; end: number; line: number; column: number };
type Diagnostic = { code: string; message: string; span?: Span; phase: 'lex'|'parse'|'semantic'|'runtime'|'wasm'|'build' };
type Result<T> = { ok: true; value: T } | { ok: false; diagnostics: readonly Diagnostic[] };
type Snapshot = Readonly<Record<string, number>>;
type TraceEvent = {
  step: number; kind: 'assign'|'print'|'condition';
  span: Span; variables: Snapshot;
  name?: string; value?: number; output?: number; condition?: boolean;
};
type Execution = { output: readonly number[]; variables: Snapshot; trace: readonly TraceEvent[] };
type Limits = { maxSteps: number; maxOutput: number; maxTrace: number };
```

Offsets are zero-based UTF-16 indices, end exclusive; line and column are one-based. Tabs count as one column; CRLF is one newline. Source spans refer to original input even after optimization. Tokens carry kind, lexeme and span; integer tokens additionally carry a validated numeric value. EOF has a zero-length span.

AST nodes use a discriminant kind and span. Program has statements; Assign has name and value; Print has value; If/While have condition and body; Integer has value; Variable has name; Unary has operator and operand; Binary/Compare have operator, left, right. Expressions exclude Compare; conditions require Compare. Arrays and fields are readonly.

## Functions
| Function | Contract |
|---|---|
| tokenize(source) | Result of token array including EOF |
| parse(tokens) | Result of Program; consumes EOF |
| validate(program) | Result of validated Program; no mutation |
| interpret(program, limits) | Result of Execution; fresh environment each run |
| optimize(program) | New Program and ordered records of span, before, after, rule |
| generateC/Python/Wat(program) | Complete standalone source/module string |
| assembleWat(wat) | Promise of Result of Uint8Array |
| runWasm(bytes, limits) | Host adapter; Promise of Result of output array |

Only validated programs reach execution/generation. Expected user errors return diagnostics, not unhandled exceptions. Unexpected internal failures are surfaced separately. Stop at first lexical/parser error for MVP; semantic validation may stop at first error. No partial result is labeled successful.

Default limits: 100000 statement/condition steps, 10000 outputs, 100000 trace events, 100000 UTF-16 source units, 128 nested syntax levels; report a limit diagnostic on excess, never silently truncate a successful trace. Worker timeout 5 seconds per request; termination and replacement on timeout. A step is counted before every assignment, print or condition evaluation, including false exit conditions. Snapshot is taken after the event; print/condition do not mutate it. Step indices start at 1. Use Map or null-prototype records for variable storage and snapshot conversion.

## Diagnostics
| Code | Meaning |
|---|---|
| ASTRA-L001 | Unexpected character |
| ASTRA-L002 | Integer literal out of range |
| ASTRA-P001 | Unexpected token or EOF |
| ASTRA-P002 | Missing semicolon |
| ASTRA-S001 | Variable not definitely assigned |
| ASTRA-R001 | Step/trace/output budget exceeded |
| ASTRA-R002 | Worker timeout |
| ASTRA-W001 | WAT assembly failure |
| ASTRA-W002 | WASM instantiation or execution failure |
| ASTRA-R003 | Source size or nesting limit exceeded |

Messages contain actionable text and source location where available. Worker messages carry requestId, operation, and Result payload; ignore stale responses. Reset or edits invalidate prior artifacts. Never reuse a previous success state for new source.

---

<div align="center">
  <img src="../assets/brand/astra-footer.png" alt="Astra programmer and Daijin in a cozy cosmic coding space" width="100%">
  <p><em>Powered by logic. Supervised by Daijin.</em></p>
</div>
