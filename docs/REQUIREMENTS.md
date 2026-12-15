# Academic requirements traceability

Jala University Programming Languages Capstone Final, MiniLang Toolchain. Due December 16, 2026, 23:59; 200 points. Individual live defense in English, 5–10 minutes. Academic requirements remain planned; the stage evidence below records partial progress only.

Stage 01 (December 15, 2026): the canonical source for R03 exists in `examples/main.astra` but has not been executed. For R11, clean dependency installation, strict typechecking, lint, formatting, one React smoke test and the web-only production build are verified in [TESTING.md](TESTING.md#stage-01-evidence--december-15-2026). Toolchain automation, T16 and the complete R11 requirement remain planned.

| ID | Requirement | Implementation / verification | Evidence |
|---|---|---|---|
| R01 | Own language, inspiration, syntax, limits | Lexer T01–T02 verified; T03–T06 planned | tests/lexer.test.ts; PDF syntax planned |
| R02 | At least five features | All eight; T03–T08 | Source/tests |
| R03 | Three variables, arithmetic, loop, comparison, print | Main fixture; T08 | Actual output |
| R04 | Internal representation | AST; T03–T04 | Actual tree |
| R05 | Interpreter and trace | T07–T11 | Terminal and trace |
| R06 | C/C++ in Part 3 | C generator; T13 | Complete generated C |
| R07 | Python/C# in deliverables/rubric | Python generator; T13 | Complete generated Python |
| R08 | Optimization before/after, preserved meaning | T12 | Actual diff/equivalence |
| R09 | WAT/WASM locals, initialization, multiplication, loop, subtraction | T14 | Module/binary |
| R10 | Browser WASM execution | T15 | Actual browser screenshot |
| R11 | Automated flow and distribution | T16 | Commands/build log |
| R12 | Five technical reflection questions | Report | Written answers |
| R13 | PDF with title/name, source, explanations, trace, screenshots | Academic standard | Final PDF |
| R14 | English live defense | Demo/script | Rehearsal |

Stage 02 (December 15, 2026): R01 has verified lexical rules and the source-size limit through 59 lexer tests (T01/T02 and the source-size portion of T11). R03's canonical fixture is tokenized but has not been executed. Parsing, semantic checks, runtime limits and all complete academic deliverables remain planned. See [Stage 02 verification](TESTING.md#stage-02-evidence--december-15-2026) for commands and results.

See TESTING.md for test IDs. Link actual evidence and status after implementation. No invented pass counts.

## Reflection and rubric
Explain hardest stage and why; compare advantages/disadvantages of interpreting, transpiling and compiling to WASM; relate AST-based transformation to Babel; explain build automation versus bundling; propose improvements. Connect OOP/module design and imperative paradigm to course concepts. Explain direct WAT lowering rather than imply C was compiled to WASM. Cover both inconsistent target-language requirements. Capture source, trace, before/after optimization, generated C/Python/WAT, actual browser WASM and build execution. PDF is primary submission; repository link is supplementary. Use Brazilian Portuguese academic format, code in monospaced blocks and only real screenshots.

---

<div align="center">
  <img src="../assets/brand/astra-footer.png" alt="Astra programmer and Daijin in a cozy cosmic coding space" width="100%">
  <p><em>Powered by logic. Supervised by Daijin.</em></p>
</div>
