# Academic requirements traceability

Jala University Programming Languages Capstone Final, MiniLang Toolchain. Due December 16, 2026, 23:59; 200 points. Individual live defense in English, 5–10 minutes.

Current release baseline: [Astra quality #49](https://github.com/ElisaDrumond/astra-lang/actions/runs/49655082113), commit 6e83aa0. All 483 distinct tests pass; see [TESTING.md](TESTING.md) for historical and current evidence. Implementation evidence is distinguished from report/submission completion.

| ID | Requirement | Implementation / verification | Evidence |
|---|---|---|---|
| R01 | Own language, inspiration, syntax, limits | Core verified; report pending | LANGUAGE.md; T01–T11 |
| R02 | At least five features | Implemented and verified | Lexer/parser/semantic/interpreter suites |
| R03 | Three variables, arithmetic, loop, comparison, print | Canonical fixture verified | Output 12,10,8,6,4,2,0; base=3/factor=4/energy=0 |
| R04 | Internal representation | AST verified; diagram implemented | Parser tests, AST layout tests, browser screenshots |
| R05 | Interpreter and trace | Verified | All 24 canonical events asserted; trace UI |
| R06 | C/C++ in Part 3 | C11 verified | T13; 32 strict compilations/runs |
| R07 | Python/C# in deliverables/rubric | Python 3 verified | T13; 32 fixture executions |
| R08 | Optimization before/after, preserved meaning | Verified | T12; one canonical fold, unchanged trace; native/WASM equivalence |
| R09 | WAT/WASM locals, initialization, multiplication, loop, subtraction | Verified in Node host | T14 WAT, assembly and runtime suites |
| R10 | Browser WASM execution | Implemented; development-browser evidence supplied; production smoke pending | T15; WASM completion screenshots; worker-client tests |
| R11 | Automated flow and distribution | Verified | T16; CLI/build tests, CI #30/#49, Windows build logs |
| R12 | Five technical reflection questions | Pending academic report | Written answers to be prepared from actual work |
| R13 | PDF with title/name, source, explanations, trace, screenshots | Pending | Final Portuguese academic PDF |
| R14 | English live defense | Pending | Presentation, demonstration and rehearsal |

## Evidence index

- Language and runtime: [LANGUAGE.md](LANGUAGE.md), [API_CONTRACTS.md](API_CONTRACTS.md).
- Architecture and generated targets: [ARCHITECTURE.md](ARCHITECTURE.md), tests/native/equivalence.test.ts, tests/wasm-runtime.test.ts.
- CLI: tests/toolchain.test.ts, tests/cli.test.ts, [BUILD.md](BUILD.md).
- Playground: [PLAYGROUND.md](PLAYGROUND.md), tests/worker-client.test.ts, tests/ast-layout.test.ts, developer-supplied screenshots (not yet committed).
- Quality: [TESTING.md](TESTING.md), [CI #49](https://github.com/ElisaDrumond/astra-lang/actions/runs/49655082113), [TECHNICAL_DEBT.md](TECHNICAL_DEBT.md).

The original stage-by-stage implementation evidence remains in TESTING.md. Do not count coverage reruns as distinct tests or claim that native code is executed in the browser. Final report and defense are separate academic deliverables.

---

<div align="center">
  <img src="../assets/brand/astra-footer.png" alt="Astra programmer and Daijin in a cozy cosmic coding space" width="100%">
  <p><em>Powered by logic. Supervised by Daijin.</em></p>
</div>
