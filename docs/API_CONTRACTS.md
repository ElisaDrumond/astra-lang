# Internal API contracts

Normative v0.1 design. Stages 02–07 implement shared contracts, the frontend, semantic validation, interpreted execution/trace, constant folding and C/Python generation; WAT/WASM adapters are implemented and verified in the Node host in Stage 08; CLI and browser integration are implemented in Stages 09–10. All APIs are platform-independent except assembly and host adapters. Use strict TypeScript and readonly data.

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

## Interpreter boundary, trace and budgets

Stage 05 exports `interpret(program: Program, limits: Limits = DEFAULT_LIMITS): Result<Execution>` from `src/core/interpreter/interpret.ts`. Execution/Snapshot/TraceEvent/Limits and constants live in `src/core/interpreter/execution.ts`. Input remains a typed, parser-produced, depth-bounded AST; it is not an unknown/JSON or cyclic graph decoder. Because validation has no persistent brand/registry, interpret calls validate again before creating its execution environment. Semantic failure returns ASTRA-R005 with phase runtime, the offending Variable span and the original semantic explanation, and executes nothing. A previous validation success does not authorize a subsequently modified AST. Unexpected internal failures remain separate exceptions.

Limits are a complete object of nonnegative safe integers: maxSteps, maxOutput and maxTrace. Zero is valid, including all-zero budgets for an empty program. Missing fields, negative/fractional/nonfinite/unsafe values and malformed limit objects return ASTRA-R004 with phase runtime and Program span, before validation/execution. Omitting the whole argument uses frozen DEFAULT_LIMITS (100000, 10000, 100000 respectively); larger valid custom budgets are permitted, subject to the independent snapshot safeguard below.

Every assignment, print and condition reserves a step before evaluation. Then trace capacity and, for print, output capacity are checked. Failure priority is steps, trace, output. Conditions use the Compare span, statements use the whole assignment/print span, and false while-exit conditions consume a step/event. Conditions/prints do not change variables; assignment snapshots reflect the completed write. Indices start at 1. Events contain only their relevant name/value, output or condition fields. Each call has a fresh global Map; executed control bodies share it. The returned Execution, arrays, events, copied spans and independent snapshots are frozen. Snapshots/final variables are null-prototype records; later events/calls cannot mutate previous results. The original AST is neither mutated nor frozen.

Additional fixed host safeguard: MAX_SNAPSHOT_UNITS = 1000000. Each retained snapshot costs one record unit plus one unit per variable entry, including the independently retained final-variable snapshot. Cost is checked before snapshot allocation and exact capacity is permitted. This bounds the quadratic cumulative copying risk from many growing environments, as well as empty snapshot record counts. It is a structural allocation bound, not an exact JavaScript heap-byte measurement (TD-008). Exceeding it returns ASTRA-R001 with phase runtime and current event span; a final-snapshot failure uses Program span. This may reject an execution below the three configurable event/output budgets; it is an explicit host resource limit, not truncation or a grammar change. No failure returns partial successful output/trace. Browser wall-clock timeouts and termination remain deferred to integration.

Reusable arithmetic lives in `src/core/i32.ts`: addI32, subtractI32, multiplyI32, negateI32 and compareI32. Operands are signed i32 numbers; addition/subtraction/negation coerce signed low 32 bits, multiplication uses Math.imul and comparisons use signed numeric operands. Expression and comparison operands are evaluated left to right. Constant folding reuses the arithmetic functions without invoking the interpreter.

## Constant-folding result and records

Stage 06 exports `optimize(program: Program): OptimizationResult` from `src/core/optimizer/optimize.ts`; the readonly result/record types live in `src/core/optimizer/optimization.ts`:

```ts
type OptimizationRule = 'fold-add-i32' | 'fold-subtract-i32' | 'fold-multiply-i32' | 'fold-negate-i32';
type OptimizationRecord = {
  readonly span: Span;
  readonly before: Binary | Unary;
  readonly after: Integer;
  readonly rule: OptimizationRule;
};
type OptimizationResult = {
  readonly program: Program;
  readonly records: readonly OptimizationRecord[];
};
```

Input is a typed, depth-bounded Program from the frontend or an earlier optimization pass. Pipeline callers validate first; optimize is a pure structural transformation, not a validator or executor, and does not return Result or prove control flow. It creates a new Program, nodes, spans and statement/body arrays even when no folds apply, without sharing objects with the input. The returned graph and records use readonly TypeScript contracts; runtime freezing remains the existing TD-004 assessment. Records can share nodes within the newly created result graph.

Traversal is deterministic: statements in source order; each control's comparison left/right operands, then its body; each arithmetic expression's left child before right child (or unary operand), then the parent. A record is appended only when a Unary or Binary becomes an Integer. `before` captures that local operation with its children already folded, not the untouched original parent subtree; `after` is the replacement Integer. All three record/node spans preserve the original operation's span, including grouping delimiters. This makes the ordered records suitable for stepwise before/after views without inventing source text.

Only constant +, -, *, and unary minus fold using i32 semantics. Negative Integer values are valid in optimized ASTs. Variables, statement order/names, Compare operators/nodes and control structure remain intact; constant operands inside comparisons and all control bodies may fold even if a body is unreachable. There is no propagation, substitution, variable algebra, comparison folding, removal or loop transformation. A second pass returns an equal new Program with no records. Original/optimized execution equivalence includes output, final state and the full statement/condition trace with unchanged source spans.

## Source generation boundary

Stage 07 exports `generateC(program: Program): string` from `src/core/transpilers/c/generate-c.ts` and `generatePython(program: Program): string` from `src/core/transpilers/python/generate-python.ts`. Both return deterministic complete standalone source with a final newline, support parser-produced and optimized signed i32 Integer nodes, and never mutate or execute the AST. Input is a typed, depth-bounded Program as in earlier stages, not an unknown JSON decoder.

Pipeline callers must validate first. Each generator independently calls validate before emitting source, so a stale earlier validation cannot authorize a modified invalid Program. The string-returning API has no Result payload: an invalid generator invocation is a caller contract violation, reported by `GenerationContractError` with unchanged readonly semantic diagnostics (including S001, phase and original span). Expected source errors should be handled from validate's Result before invoking generation; future host adapters must handle the typed contract error if this precondition is violated. No partial source string is returned. Internal name-map inconsistencies remain separate errors.

`transpilers/target-names.ts` shares `createTargetNames(program): ReadonlyMap<string, string>` and `targetName(names, name)`. It reuses collectAssignedNames, mapping unique targets in depth-first first-encounter source order to v0, v1, etc., including body-only targets. All reads/writes use the same map; source keywords, helpers, constructor and __proto__ never become target identifiers. The WAT generator reuses this same mapping.

C output is C11: upfront initialized uint32_t slots, static inline arithmetic helpers using uint64_t intermediates and explicit uint32_t conversion, signed interpretation via int64_t and subtraction of 4294967296 for the high half, signed comparisons and printf with PRId64. Negative optimized literals are emitted as UINT32_C unsigned representations, avoiding unsafe signed conversions. `(void)` slot reads at the end avoid unused/set-only variable warnings without observable output. All control bodies reuse upfront slots; initialization does not authorize source reads rejected by validation.

Python output defines a dependency-free signed wrapping helper and main entry point. Each arithmetic/unary operation wraps independently, comparisons operate on signed values, and control bodies share main's locals. Empty bodies/programs use pass. Neither target folds comparisons, changes control flow or adds execution limits; generated native execution is tested separately with host time/output limits. Only ordered stdout is observed from native targets; final-variable equivalence is checked between original/optimized interpreters.

Python depth compatibility: wrapping calls themselves preserve arithmetic grouping without redundant nested parentheses. At physical indentation depth 12, nonempty body fragments are emitted as static helper functions within main; all target slots are then bound upfront and helpers use nonlocal declarations to share them. This keeps each function below Python's static block/indentation limits while preserving Astra's approved 128-level expressions and controls, condition reevaluation and global storage. It adds no source-language scope or smaller source nesting limit. Original/optimized native fixtures cover maximum binary, unary, if and while depth.

## WebAssembly generation, assembly and execution

Stage 08 exports `generateWat(program: Program): string` from `src/core/wasm/generate-wat.ts`. Like the C/Python generators, it revalidates the typed AST through createTargetNames and throws GenerationContractError for a violated semantic precondition. It emits deterministic, complete WAT with a final newline, upfront i32 locals, native wrapping arithmetic, signed comparisons, structured if/block/loop control and unique loop labels. For deep control trees, the generator outlines nonempty bodies into private helper functions at physical control depth 18 (including two base indentation levels); private mutable i32 globals share storage across those helpers and are reset at run entry. Shallow programs retain upfront locals. This is backend lowering only: source depth, condition reevaluation and assignment semantics remain unchanged. Both original and optimized ASTs are supported. The module imports env.print(i32) and exports run() with no results.

`assembleWat(wat: string): Promise<Result<Uint8Array>>` uses pinned WABT 1.0.39, resolves names, validates, assembles and copies the binary before destroying the parsed module. Parse/validation/assembly failures return ASTRA-W001 with phase wasm and no partial binary.

`runWasm(bytes: Uint8Array, limits: Pick<Limits, 'maxOutput'> = DEFAULT_LIMITS): Promise<Result<readonly number[]>>` compiles and instantiates a fresh actual WebAssembly module, calls its run function and captures ordered signed output through env.print. The host enforces a nonnegative safe-integer output limit, default 10000. Invalid limits return R004; exceeding the print cap returns R001; compilation, linking, missing entry point or execution failure returns W002. Successful output is frozen; no failed execution returns a successful partial output. This low-level host adapter must be invoked in a terminable worker for user programs: print caps cannot stop silent loops. The browser worker timeout, cancellation and stale-result handling are implemented in Stage 10; no equivalent WASM instruction/trace counting is claimed.

## Integrated toolchain

Stage 09 adds `buildToolchain(source: string): Promise<Result<ToolchainArtifacts>>` in src/core/toolchain.ts. It performs tokenization, parsing, validation, bounded original interpretation, optimization, optimized target generation and WAT assembly. The result contains tokens, ast, optimizedAst, optimization, execution, c, python, wat and wasm. Expected failures short-circuit with the original diagnostic and no successful artifact payload. The core does not access the filesystem or execute the WASM artifact; hosts execute WASM separately under the required isolation policy.

## Functions
| Function | Contract |
|---|---|
| buildToolchain(source) | Result of integrated artifacts and original execution |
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
| ASTRA-R001 | Step/trace/output/cumulative snapshot budget exceeded |
| ASTRA-R002 | Worker timeout |
| ASTRA-W001 | WAT assembly failure |
| ASTRA-W002 | WASM instantiation or execution failure |
| ASTRA-R003 | Source size or nesting limit exceeded |
| ASTRA-R004 | Invalid execution limit configuration |
| ASTRA-R005 | Interpreter semantic validation contract violation |

Messages contain actionable text and source location where available. Worker messages carry id, kind (build or wasm), and Result payload; ignore stale responses. Reset or edits invalidate prior artifacts. Never reuse a previous success state for new source.

## Browser host protocol

`worker-protocol.ts` defines requests { id, kind: 'build', source } or { id, kind: 'wasm', bytes }; replies carry matching id/kind and the corresponding Result. `worker-client.ts` creates a fresh worker per request, terminates it on every settled outcome, returns cancellation separately, and reports R002 on timeout or W002 on worker creation/execution failure. `use-playground.ts` tracks a monotonically increasing revision to reject old responses even after asynchronous completion. Run All executes the second request only after a successful current build. The five-second budget applies per request, not to the combined Run All sequence. No instruction-equivalent budget is claimed for WASM.

---

<div align="center">
  <img src="../assets/brand/astra-footer.png" alt="Astra programmer and Daijin in a cozy cosmic coding space" width="100%">
  <p><em>Powered by logic. Supervised by Daijin.</em></p>
</div>
