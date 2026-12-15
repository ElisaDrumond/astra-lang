# Astra — functional and technical specification

v0.1 functional baseline; current verification and academic evidence are tracked separately in REQUIREMENTS.md and TESTING.md. An educational imperative language with a browser playground and CLI, demonstrating course concepts rather than a production compiler.

## Functional requirements and acceptance
| ID | Requirement | Acceptance |
|---|---|---|
| F01 | Read .astra source | CLI fixture and editable browser source produce same tokens |
| F02 | Lexer/parser/AST | All eight language features parse, with spans and diagnostics |
| F03 | Semantic validation | Unassigned reads rejected before execution or generation |
| F04 | Interpreter | Correct signed i32 output and final state |
| F05 | Trace | Ordered assignment, condition and print events with immutable snapshots |
| F06 | Optimizer | Constant-only arithmetic folds; original AST unchanged; equivalent output/state |
| F07 | C/Python targets | Complete standalone programs preserving semantics |
| F08 | WAT/WASM | Complete module, binary assembly and actual browser execution |
| F09 | Build | One npm build produces toolchain artifacts and web bundle |
| F10 | Playground | Real source editing, AST, trace, optimization, generated code and separate WASM output |
| F11 | Errors and limits | Structured diagnostics, cancellation and timeout without UI freeze |

Both C and Python are included because the assignment requests C/C++ in Part 3 but Python/C# in the deliverable list and rubric. No C-to-WASM dependency: direct WAT generation.

## Canonical fixture
```astra
base = 3;
factor = 2 + 2;
energy = base * factor;
while (energy > 0) {
  print energy;
  energy = energy - 2;
}
if (energy == 0) {
  print 0;
}
```
Expected stdout: 12,10,8,6,4,2,0, one per line. Final variables base=3, factor=4, energy=0. Fold factor expression to 4. These canonical predictions are verified by the interpreter, optimizer, native target and WASM test suites.

## Nonfunctional requirements
Deterministic output, reproducible installation, no eval or remote code execution, bounded worker resources, keyboard accessibility and responsive readable layout. Use source spans for diagnostics. Never display fabricated success. See API_CONTRACTS, TESTING and BUILD for measurable limits and verification.

## Scope exclusions
No strings, functions, division, arrays, floats, else, break, authentication, database, remote backend or persistent file system. Rich editor, dark mode, elaborate animations and easter eggs optional. The GUI is optional academically except actual WASM browser evidence; the chosen playground is our integration strategy.

## Academic outputs
Source repository, actual generated code and trace, optimization comparison, WASM browser evidence, build evidence, condensed PDF with code excerpts and technical reflection, English defense of 5–10 minutes. See REQUIREMENTS.md. Implementation and automated verification are recorded; report, final browser acceptance and defense remain delivery tasks.

---

<div align="center">
  <img src="../assets/brand/astra-footer.png" alt="Astra programmer and Daijin in a cozy cosmic coding space" width="100%">
  <p><em>Powered by logic. Supervised by Daijin.</em></p>
</div>
