# Astra — Technical and Functional Specification

Status: proposed implementation baseline (v0.1.0). No implementation or test result is claimed here.

## Purpose
Astra is an educational imperative mini-language demonstrating interpretation, source-to-source translation, optimization, WebAssembly compilation and automated builds. The playground makes the pipeline observable; correctness takes priority over decoration.

## Functional scope
- Read .astra source from CLI or editable browser input.
- Tokenize, parse and validate source into a shared AST with source locations.
- Support integer variables, assignment, +, -, *, >, <, ==, blocks, if, while and print.
- Interpret the original AST and expose ordered output and execution trace.
- Fold constant arithmetic expressions in a separate AST; show before/after and compare outputs.
- Generate complete C and Python programs from the AST. Both targets address the conflicting target-language wording in the assignment.
- Generate complete WAT, assemble binary WASM with WABT and instantiate it in the browser using an imported integer print function.
- Automate interpreter execution, source generation, WASM generation and artifact packaging through npm.
- Display diagnostics rather than simulated success.

## Acceptance example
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
Expected output: 12, 10, 8, 6, 4, 2, 0. Expected final state: base=3, factor=4, energy=0. These are predictions, not observed results.

## Playground
Editor, examples (Constellations), guide, token/AST view (Syntax Universe), trace (Star Trail), optimization (Stardust), C/Python/WAT tabs, Cosmic Console and explicit WASM execution. Include reset and clear error states. Daijin reactions follow actual state transitions.

## Quality and boundaries
Deterministic behavior, clear line/column diagnostics, bounded browser execution, keyboard navigation, readable code and reproducible builds. No authentication, persistence, networking, functions, strings, arrays, floating point or professional compiler scope. Animations and dark theme are optional after acceptance criteria pass.

## Deliverables
Source repository, generated artifacts, tests, real terminal/browser screenshots, condensed academic PDF, and English defense (5–10 minutes). See LANGUAGE, ARCHITECTURE and REQUIREMENTS for normative implementation details.
