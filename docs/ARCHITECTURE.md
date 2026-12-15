# Astra Architecture

v0.1 implementation baseline. Stages 02–08 implement the frontend, semantic validator, i32 interpreter with bounded trace, constant folding, C/Python generation, direct WAT lowering, WABT assembly and WebAssembly execution. Node-host verification passed. Stage 09 integrates the core pipeline and CLI; Stage 10 adds the worker-isolated React Playground and its educational views. The release baseline passes automated checks locally and in Linux CI.

```mermaid
flowchart TD
 S[Source] --> L[Lexer]
 L --> P[Parser]
 P --> A[AST]
 A --> V[Semantic validation]
 V --> I[Interpreter and trace]
 V --> O[Constant folding]
 O --> J[Optimized interpreter]
 O --> C[C generator]
 O --> PY[Python generator]
 O --> W[WAT generator]
 W --> B[WABT assembler]
 B --> R[WASM runtime]
```

## Modules
| Path | Responsibility |
|---|---|
| src/core/lexer | Tokenize, spans, lexical diagnostics |
| src/core/source-span.ts, diagnostic.ts, result.ts | Shared readonly source location, diagnostic and result contracts |
| src/core/parser | Recursive descent, precedence, AST creation |
| src/core/ast | Readonly discriminated node types |
| src/core/semantic | Definite assignment and name collection |
| src/core/i32.ts | Reusable signed i32 arithmetic and comparisons |
| src/core/interpreter | Environment, i32 arithmetic, trace, budgets |
| src/core/optimizer | Pure bottom-up constant folding and records |
| src/core/transpilers/c | Standalone C generation |
| src/core/transpilers/python | Standalone Python generation |
| src/core/transpilers/target-names.ts | Revalidation boundary and shared deterministic name mapping |
| src/core/wasm | WAT generation, WABT assembly and bounded-output WASM host adapter |
| src/core/toolchain.ts | Integrated frontend, interpretation, optimization and target generation |
| src/cli | Node CLI, owned-directory cleanup and complete artifact publication |
| src/playground | React UI, workers, state and styles |
| examples, tests, scripts, assets, docs | Fixtures, verification, automation, artwork, specifications |

Core imports no DOM, React or Node filesystem APIs. Use explicit interfaces/classes where they clarify responsibilities and OOP concepts, not unnecessary inheritance. No global mutable execution state. API_CONTRACTS.md defines data contracts.

`ast/nodes.ts` separates arithmetic Expression from Compare conditions. `parser/parse.ts` owns fresh per-call descent state and bounded AST depth bookkeeping; `parser/token-stream.ts` validates the typed input stream before descent. Binary chains are parsed iteratively with left associativity. LANGUAGE.md defines the shared nesting convention; no semantic validation or evaluation occurs in parsing.

## Backend lowering
`transpilers/c/generate-c.ts` and `transpilers/python/generate-python.ts` return standalone source. `transpilers/target-names.ts` revalidates and shares deterministic v0/v1 name maps. Native filesystem/process handling exists only under tests/native; npm build does not invoke a C compiler or Python. API_CONTRACTS.md defines the typed generator contract error and lowering details.

`optimizer/optimize.ts` performs a pure bottom-up rewrite using the same i32 arithmetic as the interpreter. `optimizer/optimization.ts` defines readonly result and local before/after record types. It clones the input graph, preserves Compare/control nodes, and neither invokes execution nor imports host APIs. Record order and the caller's validation boundary are defined in API_CONTRACTS.md.

`semantic/validate.ts` checks definite assignment with per-call Sets and independent copies for control bodies. It returns the same Program on success; `semantic/collect-assigned-names.ts` separately collects all targets in deterministic first-encounter source order for future lowering. Neither module evaluates expressions or imports host APIs. The successful Result is the explicit validation boundary described in API_CONTRACTS.md.

Collect variable names deterministically and map to safe generated identifiers v0, v1, etc. Preserve program-global storage; do not accidentally introduce target block scopes. Parenthesize generated expressions. JavaScript uses signed bitwise coercion for addition/subtraction/negation and Math.imul for multiplication. Python wraps every arithmetic operation using signed i32 helper. C stores uint32_t, performs arithmetic using uint64_t intermediates then converts to uint32_t (avoiding signed overflow even on unusual integer-promotion targets); signed interpretation uses int64_t and subtracts 4294967296 for high bit set; compare signed values and print with portable inttypes format macros. Declare locals upfront; validator prevents uninitialized reads.

WAT module imports env.print with i32 parameter and exports run with no parameters/results. Declare i32 locals upfront. Assign via local.set, read local.get; literals i32.const; arithmetic i32.add/sub/mul; unary minus 0 minus operand; comparison i32.gt_s/lt_s/eq. If uses structured if/end. While uses uniquely labeled block/loop, condition then i32.eqz and br_if exit, body then br loop. Example for x=2; while(x>0){print x; x=x-1;}:
```wat
(module
  (import "env" "print" (func $print (param i32)))
  (func (export "run") (local $v0 i32)
    i32.const 2
    local.set $v0
    block $exit0
      loop $loop0
        local.get $v0
        i32.const 0
        i32.gt_s
        i32.eqz
        br_if $exit0
        local.get $v0
        call $print
        local.get $v0
        i32.const 1
        i32.sub
        local.set $v0
        br $loop0
      end
    end))
```
This example is illustrative, not generated evidence. Stage 08 implements direct lowering in wasm/generate-wat.ts, WABT assembly and module cleanup in wasm/assemble-wat.ts, and real fresh-instance execution with a host print cap in wasm/run-wasm.ts. Deep control trees use private outlined body functions and shared private i32 global slots reset at run entry; shallow programs retain locals. This bounds per-function control nesting without changing Astra's source limit. Browser execution is wrapped in terminable workers, with timeout/cancellation and stale-response rejection. Worker-client behavior is tested with fake ports; browser screenshots show the actual UI and WASM completion, while production-preview and exhaustive manual interaction checks remain pending.

## Safety and equivalence
`interpreter/evaluate.ts` evaluates expressions left to right using i32.ts. `interpreter/interpret.ts` revalidates the AST, checks limits and runs control flow with fresh Map storage. `interpreter/execution.ts` defines readonly execution/trace contracts and frozen default limits. Trace snapshots and final variables are independently copied null-prototype records; runtime results are frozen. API_CONTRACTS.md documents exact step accounting and the cumulative snapshot safeguard. Core interpreter execution remains synchronous; the browser runs it in a separate worker.

Interpreter budgets and worker timeout per API_CONTRACTS. WASM has wall-clock worker termination and host print cap; no claim of identical instruction counting across backends. C/Python are generated for local execution, not browser eval. WAT is lowered directly from the AST, not through either native source target. Native verification with timeouts. Compare ordered stdout across all available targets, interpreter final state before/after optimization. Build and test contracts in BUILD and TESTING.

## Host integration

```mermaid
flowchart LR
  CLI[Node CLI] --> TC[Core buildToolchain]
  TC --> ART[Toolchain artifacts]
  CLI --> FS[Owned output directory]
  UI[React Playground] --> WC[Worker client]
  WC --> BW[Fresh build worker]
  BW --> TC
  ART --> BW
  BW --> WC
  WC --> WB[Fresh WASM worker]
  WB --> WR[runWasm and env.print]
  WR --> WB
  WB --> WC
  WC --> UI
```

The CLI publishes a complete artifact set via a temporary sibling directory; the UI does not access the filesystem. A build worker returns the actual artifact payload, and a separate fresh worker executes the binary. Each request has a five-second deadline, matching ID/kind and termination on completion, cancellation or timeout. Source edits advance the revision and invalidate results. The main thread renders data only; ZIP serialization, AST diagram layout and syntax highlighting are presentation utilities, not compiler phases. The optimized interpreter path in the first architecture diagram is exercised by equivalence tests, not by each UI build.

---

<div align="center">
  <img src="../assets/brand/astra-footer.png" alt="Astra programmer and Daijin in a cozy cosmic coding space" width="100%">
  <p><em>Powered by logic. Supervised by Daijin.</em></p>
</div>
