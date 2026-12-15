# Internal API contracts

Normative v0.1 design. Stages 02–04 implement shared contracts, lexical tokens, readonly AST nodes, parsing and semantic validation; execution/generation APIs remain pending. All APIs are platform-independent except assembly and host adapters. Use strict TypeScript and readonly data.

Implemented entry point: `tokenize` from `src/core/lexer/tokenize.ts`, returning `Result<readonly Token[]>`. Token types live in `src/core/lexer/token.ts`; shared contracts live in `src/core/source-span.ts`, `src/core/diagnostic.ts` and `src/core/result.ts`. Fields and arrays are readonly in the TypeScript API; only INTEGER tokens carry a numeric value.

The lexer returns one diagnostic with phase `lex` on failure, without a token payload. L001 highlights the unexpected character (including both UTF-16 units for a supplementary character); L002 highlights the full integer lexeme. Source length is checked before scanning: R003 reports the source-wide size violation without a span.

Stage 03 exports `parse(tokens: readonly Token[]): Result<Program>` from `src/core/parser/parse.ts` and the node types from `src/core/ast/nodes.ts`. No input token is mutated. A structural preflight rejects missing/nonterminal/duplicate EOF, invalid token payloads and invalid or overlapping offset spans with P001. Callers must pass typed tokens; this API is not an unknown/JSON input decoder. Successful parsing consumes the terminal EOF and returns the complete Program. Syntax errors return exactly one diagnostic with phase `parse` and no partial AST: P002 when an assignment/print terminator is missing, otherwise P001. Unassigned variable reads remain syntactically valid until Stage 04.

AST span convention: leaves use their token spans; Unary begins at its minus; Binary/Compare cover both operands; assignment/print include the semicolon; If/While extend through the closing body brace. Arithmetic parentheses widen the grouped root's span to include both delimiters without a Group node; child spans remain original. Program runs from the first nontrivia token through EOF, including trailing trivia; an empty/trivia-only Program has the EOF span.

Parser safety uses the two 128-level bounds defined in LANGUAGE.md: active blocks/parentheses/unaries and recursive AST depth, including binary chains. R003 points at the disallowed syntax opener or the expression/control span whose AST depth exceeds the limit. Iterative binary parsing and depth bookkeeping avoid recursively traversing the growing AST. Parentheses/control/unary descent checks the budget before descending. Unexpected internal failures remain separate from expected diagnostics.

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

## Semantic validation boundary

Stage 04 exports `validate(program: Program): Result<Program>` from `src/core/semantic/validate.ts`. Input is a typed, parser-produced Program with the documented nesting bounds, not unknown JSON or a cyclic/unchecked object graph. On success, the returned value is the exact original Program reference; no AST fields, nodes or arrays are rewritten, annotated or frozen. There is no branded Program type or persistent validation registry: callers must check `ok` and use the successful value before later execution/generation.

Validation starts with a fresh empty Set of definitely assigned names, processes statements sequentially, and checks assignment RHS before adding the target. Arithmetic and comparison reads are visited left to right; unary operands, print values and control conditions are checked. Each control body receives a copy of its incoming set, and its new names are discarded on exit. Neither literal conditions nor possible loop iterations are evaluated or proved. The first unassigned read returns one ASTRA-S001 diagnostic with phase `semantic`, the variable name in an actionable message, and its original Variable node span, without a successful Program payload. Grouped Variable spans retain the parentheses established by the parser; see TD-007.

`collectAssignedNames(program: Program): readonly string[]` in `src/core/semantic/collect-assigned-names.ts` independently collects all assignment targets, deduplicated in first-encounter source order (depth-first through control bodies). This includes targets that are not definitely assigned after a control body. Read-only names are excluded. Collection is structural, does not imply successful validation, and returns a fresh list per call; future generators must call it only after successful validation. Neither API shares mutable state between calls.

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
