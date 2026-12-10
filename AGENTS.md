# Agent Instructions — Astra

Read docs/SPECIFICATION.md, LANGUAGE.md, ARCHITECTURE.md, DESIGN_SYSTEM.md and REQUIREMENTS.md before changing code. This is an individual educational capstone; keep solutions understandable and explain decisions. Documentation and source identifiers in English; academic report in Brazilian Portuguese; defense in English.

## Priorities
1. Correct lexer/parser/AST and semantic validation.
2. Interpreter and accurate trace.
3. Constant folding, C/Python generators and complete WAT/WASM.
4. Reproducible build and tests.
5. Real playground integration and visual polish.

Follow specified signed i32 semantics across targets. Use small modules, strict TypeScript, explicit types, deterministic tests and meaningful diagnostics. Core stays independent of platform adapters. Do not use eval. Bound browser execution. Preserve user artwork and visual tokens. Never replace real execution with hardcoded results; label mockups clearly. Do not claim tests passed unless executed. Do not commit secrets, node_modules or generated dist files. Keep changes scoped; document deviations and update tests/specs when behavior changes.

Before completion, run available checks, report commands/results and unresolved limitations. Use conventional commits. Do not push unrelated changes or rewrite history. Prioritize rubric requirements over optional features.
