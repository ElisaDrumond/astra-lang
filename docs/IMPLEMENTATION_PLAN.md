# Delivery plan — v0.1

Deadline: December 16, 2026, 23:59. Prioritize executable academic requirements over decorative extras. Stages are gates, not claims of completion.

| Stage | Deliverable | Gate | Suggested commit |
|---|---|---|---|
| 1 | Project scaffold, npm scripts, strict TS, Vitest | install, typecheck and smoke test | chore: initialize Astra workspace |
| 2 | Lexer | T01–T02 | feat(core): implement lexer |
| 3 | Parser and AST | T03–T04 | feat(core): implement parser |
| 4 | Semantic validator | T05–T06 | feat(core): validate assignments |
| 5 | Interpreter and trace | T07–T11 | feat(core): execute Astra programs |
| 6 | Constant folding | T12 | feat(core): fold constant expressions |
| 7 | C and Python generators | T13 | feat(toolchain): add source generators |
| 8 | WAT/WASM | T14 | feat(wasm): generate and execute modules |
| 9 | CLI automation | T16 | feat(cli): integrate toolchain |
| 10 | Playground with actual execution | T15, T17 | feat(playground): integrate toolchain |
| 11 | Final integration, debt, evidence, report and English defense | R01–R14 reviewed | docs: record capstone evidence |

Use a feature branch and small commits. Agent reads all docs first, implements one stage, runs checks and reports exact results. Do not push automatically. Stage dependencies are sequential except UI shell may be built independently. If deadline pressure occurs, use plain textarea, simple AST tree and trace table; defer dark mode, rich editor, animation and easter eggs. Do not defer browser WASM evidence, optimization demonstration, build automation or report.

Report in Brazilian Portuguese following provided academic standard; PDF is main submission. Include source excerpts, actual screenshots, trace, both target languages, WAT, build command, limitations and five reflection answers based on work performed. Defense in English, 5–10 minutes: goal, architecture, source demo, trace, optimization, targets, browser WASM, tests and lessons. Reserve time for actual capture and rehearsal.

## Release status

Stages 01–10 are implemented; the automated release baseline is green at [Astra quality #49](https://github.com/ElisaDrumond/astra-lang/actions/runs/49655082113). Stage 11 is in progress. The original plan combined WAT/WASM and CLI; the executed roadmap separates those gates. Feature freeze applies: only release-blocking corrections, security, documentation and delivery evidence remain in scope. Final manual browser acceptance, report, English defense and authorized merge are not marked complete.

---

<div align="center">
  <img src="../assets/brand/astra-footer.png" alt="Astra programmer and Daijin in a cozy cosmic coding space" width="100%">
  <p><em>Powered by logic. Supervised by Daijin.</em></p>
</div>
