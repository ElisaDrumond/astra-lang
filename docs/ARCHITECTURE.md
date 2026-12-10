# Astra Architecture

Status: proposed baseline.

## Pipeline
```mermaid
flowchart TD
  S[Source] --> L[Lexer]
  L --> P[Parser]
  P --> A[AST]
  A --> V[Semantic validation]
  V --> I[Interpreter and trace]
  V --> O[Constant folding]
  O --> C[C generator]
  O --> PY[Python generator]
  O --> W[WAT generator]
  O --> J[Optimized interpreter]
  W --> B[WABT assembler]
  B --> R[Browser WASM runtime]
```

## Layout
- src/core/lexer, parser, ast, semantic, interpreter, optimizer, diagnostics
- src/core/transpilers/c and python; src/core/wasm
- src/core/toolchain.ts: orchestration facade
- src/cli/: Node filesystem and CLI adapters
- src/playground/: React views, components, workers and styles
- assets/: original artwork and individual PNGs
- examples/, tests/, scripts/, docs/, dist/ (generated, ignored)

Core code must not import React, DOM or Node filesystem APIs. Use TypeScript discriminated unions for AST and classes or explicit interfaces for lexer, parser, interpreter and generators. Keep state per invocation, no shared mutable globals.

## Contracts
parse(source) returns AST and tokens or structured diagnostics; validate(ast) checks definite assignment; interpret(ast, options) returns output, final variables and trace; optimize(ast) returns a new AST and transformation records; generateC/Python/Wat(ast) return complete text; assembleWat(wat) returns bytes. Toolchain facade coordinates these and never fabricates output.

## Backend equivalence
Use Math.imul and signed bitwise coercion for JavaScript arithmetic. Python emits an i32 helper and wraps every arithmetic expression. C must avoid signed overflow and implementation-defined unsigned-to-signed casts: use uint32_t storage/arithmetic and an int64_t signed conversion helper (subtract 4294967296 for high-bit values), signed comparisons and portable formatted output. Mangle identifiers consistently to avoid target keywords. WASM uses i32 locals, i32.add/sub/mul, signed comparisons, structured block/loop/br_if and imported env.print(i32); export run. Declare all locals before instructions; validation ensures initialized reads.

## Execution safety
Run browser interpretation and WASM in terminable workers; cap trace/output and execution steps, with wall-clock timeout for WASM. Never eval source or generated JS. Native C/Python execution is local verification only, with timeouts. No remote arbitrary code execution.

## Build contract
npm install (or npm ci once lockfile exists); npm run test; npm run toolchain generates trace, C, Python, WAT and WASM under dist/toolchain; npm run build runs toolchain and Vite production build, keeping outputs in separate directories; npm run dev starts playground. Document actual commands once implemented. Include a deterministic fixture and compare original/optimized interpreter, Python, C and browser WASM outputs; external compiler availability must be explicitly reported.
