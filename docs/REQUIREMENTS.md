# Academic requirements traceability

Jala University Programming Languages Capstone Final, MiniLang Toolchain. Due December 16, 2026, 23:59; 200 points. Individual live defense in English, 5–10 minutes. Academic requirements remain planned; the stage evidence below records partial progress only.

Stage 01 (December 15, 2026): the canonical source for R03 exists in `examples/main.astra` but has not been executed. For R11, clean dependency installation, strict typechecking, lint, formatting, one React smoke test and the web-only production build are verified in [TESTING.md](TESTING.md#stage-01-evidence--december-15-2026). Toolchain automation, T16 and the complete R11 requirement remain planned.

| ID | Requirement | Implementation / verification | Evidence |
|---|---|---|---|
| R01 | Own language, inspiration, syntax, limits | T01–T10 and core T11 verified | Frontend/runtime tests; PDF planned |
| R02 | At least five features | Syntax, semantics and execution verified; T03–T08 | tests/interpreter.test.ts; report planned |
| R03 | Three variables, arithmetic, loop, comparison, print | Main fixture T08 verified | Output 12,10,8,6,4,2,0; base=3/factor=4/energy=0 |
| R04 | Internal representation | Readonly AST and T03–T04 syntax verified | tests/parser.test.ts; report/tree UI planned |
| R05 | Interpreter and trace | T07–T10 and core T11 verified | All 24 canonical events asserted; report/browser capture pending |
| R06 | C/C++ in Part 3 | C11 generator and native T13 verified | 32 strict compilations/runs; tests/native/equivalence.test.ts |
| R07 | Python/C# in deliverables/rubric | Python 3 generator and native T13 verified | 32 fixture executions; tests/native/equivalence.test.ts |
| R08 | Optimization before/after, preserved meaning | T12 folding and full execution/trace equivalence verified | tests/optimizer.test.ts; visual/report evidence planned |
| R09 | WAT/WASM locals, initialization, multiplication, loop, subtraction | T14 verified in Node host | tests/wat.test.ts, tests/wasm-assembly.test.ts, tests/wasm-runtime.test.ts |
| R10 | Browser WASM execution | T15 | Actual browser screenshot |
| R11 | Automated flow and distribution | T16 implementation; verification pending | tests/toolchain.test.ts, tests/cli.test.ts; build log pending |
| R12 | Five technical reflection questions | Report | Written answers |
| R13 | PDF with title/name, source, explanations, trace, screenshots | Academic standard | Final PDF |
| R14 | English live defense | Demo/script | Rehearsal |

Stage 02 (December 15, 2026): R01 has verified lexical rules and the source-size limit through 59 lexer tests (T01/T02 and the source-size portion of T11). R03's canonical fixture is tokenized but has not been executed. Parsing, semantic checks, runtime limits and all complete academic deliverables remain planned. See [Stage 02 verification](TESTING.md#stage-02-evidence--december-15-2026) for commands and results.

See TESTING.md for test IDs. Link actual evidence and status after implementation. No invented pass counts.
Stage 03 (December 15, 2026): R01 syntax and parser nesting safety and R04's internal AST representation are implemented and verified by 84 parser/AST tests (144 total). R02/R03 have canonical program parsing evidence, without semantic or execution verification. No complete academic deliverable is marked done. See [Stage 03 evidence](TESTING.md#stage-03-evidence--december-15-2026); interpreter-based T03 numerical assertions and T08 execution remain pending.

Stage 04 (December 15, 2026): T05/T06 definite assignment and assignment-target collection are verified by 60 semantic tests (204 total), extending R01's language-rule evidence. R02/R03's canonical fixture validates, without claiming runtime output or completing their execution acceptance. No interpreter, trace, generator, WASM or complete academic deliverable is marked implemented. See [Stage 04 evidence](TESTING.md#stage-04-evidence--december-15-2026).

Stage 05 (December 15, 2026): R02/R03 execution and R05 interpreter/trace have verified local evidence in 74 new tests (278 total). Canonical output is `[12, 10, 8, 6, 4, 2, 0]`, final variables are base=3/factor=4/energy=0 and the trace has 24 events. Step/output/trace and cumulative snapshot budgets are verified. Browser worker behavior, screenshots, optimizer/target equivalence and complete academic deliverables remain pending. See [Stage 05 evidence](TESTING.md#stage-05-evidence--december-15-2026).

Stage 06 (December 15, 2026): R08 constant folding and interpreter equivalence are verified in 44 new T12 tests (322 total). The canonical fixture has one fold (factor 2+2 to 4), unchanged output/final state and all 24 trace events. Ordered structured records are implemented; playground visualization, report evidence and cross-target equivalence remain planned. See [Stage 06 evidence](TESTING.md#stage-06-evidence--december-15-2026).

Stage 07 (December 15, 2026): R06/R07 have standalone generation and actual native equivalence evidence for 16 original/optimized fixtures, including canonical stdout 12,10,8,6,4,2,0 and depth 128. All 399 distinct tests passed (77 new, zero final failures/skips). Core coverage is statements/lines 98.89%, branches 98.10%, functions 100%, meeting unchanged 90/85/90/90 thresholds. R08 equivalence now also includes native target output. R11's final CLI/distribution build and all WAT/WASM/browser/report deliverables remain pending. See [Stage 07 evidence](TESTING.md#stage-07-evidence--december-15-2026).

Stage 08 (December 15, 2026): R09 is verified through direct WAT lowering, WABT binary assembly and actual WebAssembly execution in Node. T14 covers original/optimized fixtures, depth 128, binary contracts, canonical output and diagnostics. All 454 distinct local tests passed (419 standard and 35 native); core coverage is statements/lines 99.08%, branches 97.86% and functions 100%. [CI #24](https://github.com/ElisaDrumond/astra-lang/actions/runs/49640560286) passed. R08 output equivalence now includes WASM. R10 browser execution and R11 CLI distribution remain pending. See [Stage 08 evidence](TESTING.md#stage-08-evidence--december-15-2026).

## Reflection and rubric
Explain hardest stage and why; compare advantages/disadvantages of interpreting, transpiling and compiling to WASM; relate AST-based transformation to Babel; explain build automation versus bundling; propose improvements. Connect OOP/module design and imperative paradigm to course concepts. Explain direct WAT lowering rather than imply C was compiled to WASM. Cover both inconsistent target-language requirements. Capture source, trace, before/after optimization, generated C/Python/WAT, actual browser WASM and build execution. PDF is primary submission; repository link is supplementary. Use Brazilian Portuguese academic format, code in monospaced blocks and only real screenshots.

---

<div align="center">
  <img src="../assets/brand/astra-footer.png" alt="Astra programmer and Daijin in a cozy cosmic coding space" width="100%">
  <p><em>Powered by logic. Supervised by Daijin.</em></p>
</div>
