<div align="center">
<img src="assets/brand/astra-logo.png" alt="Astra" width="360">
<h1>Astra Language</h1>
<p><em>Where Code Sparkles ✦</em></p>
<p>A cozy, playful educational language and toolchain.</p>
<img src="assets/mascot/individual/daijin-welcome.png" alt="Daijin, astronaut cat" width="140">
</div>

## About
Astra demonstrates lexical analysis, recursive descent parsing, AST interpretation, constant folding, source-to-source translation and WebAssembly. Individual Programming Languages capstone at Jala University by Elisa Samara de Jesus Viana Drumond.

**Status:** v0.1 release candidate. Core, CLI and Stardust Playground are implemented. The December 15, 2026 baseline passed 483 distinct tests (448 standard + 35 native) locally and in [Astra quality #49](https://github.com/ElisaDrumond/astra-lang/actions/runs/49655082113), with 99.20% core line coverage and zero known vulnerabilities reported by the local full and production npm audits. Final production-browser smoke checks and academic submission remain pending.

## A little Astra program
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
Expected output: 12, 10, 8, 6, 4, 2, 0 (one value per line).

Source → tokens → AST → validation → interpreter / optimizer → C, Python, WAT → WASM. The browser playground exposes the actual artifacts and execution, with Stardust UI and Daijin.

## Quick start
Use Node.js 22.12+ within the 22.x line and npm 10: `npm ci`, `npm run test`, `npm run build`, `npm run dev`. On PowerShell systems that block `npm.ps1`, use `npm.cmd`. The build now generates ten toolchain artifacts in dist/toolchain and the web bundle in dist/web. Use `npm run toolchain -- [source.astra] [output-directory]` for a custom source and destination. See [BUILD.md](docs/BUILD.md).

## Explore Stardust

- Run All: build, interpret and execute the actual WASM binary, then compare outputs.
- Run Astra and Run WASM: separate educational execution modes.
- Syntax-highlighted editor with line numbers, source diagnostics and Ctrl/Command+Enter.
- Original/optimized AST constellation maps with zoom, Fit to view, node legend and expandable details.
- Trace, constant-fold records, generated C/Python/WAT, WASM bytes and ten-artifact ZIP export.
- Six example constellations, two intentional safety demos and a standalone nine-chapter Star Guide.
- Daydream and Midnight themes, locally persisted preference and original Daijin artwork.

After `npm run build`, use `npm run preview` for the production browser bundle. C and Python are generated for native execution, not executed in the browser.

## Quality snapshot

| Metric | Result |
|---|---|
| Standard tests | 448 / 448 |
| Native tests | 35 / 35 |
| Statements | 98.86% |
| Branches | 96.97% |
| Functions | 100% |
| Lines | 99.20% |
| Local npm audit (full / production) | 0 / 0 reported vulnerabilities |

Coverage is scoped to executable core modules, not the entire UI. See [verification](docs/TESTING.md) and [remaining limitations](docs/TECHNICAL_DEBT.md).

## Documentation
- [Specification](docs/SPECIFICATION.md)
- [Language reference](docs/LANGUAGE.md)
- [Architecture](docs/ARCHITECTURE.md)
- [API contracts](docs/API_CONTRACTS.md)
- [Playground](docs/PLAYGROUND.md)
- [Design system](docs/DESIGN_SYSTEM.md)
- [Testing](docs/TESTING.md)
- [Build](docs/BUILD.md)
- [Academic requirements](docs/REQUIREMENTS.md)
- [Implementation plan](docs/IMPLEMENTATION_PLAN.md)
- [Technical debt and release review](docs/TECHNICAL_DEBT.md)
- [Agent instructions](AGENTS.md)
- [Assets](assets/README.md)

---

<div align="center">
  <img src="assets/brand/astra-footer.png" alt="Astra programmer and Daijin in a cozy cosmic coding space" width="100%">
  <p><em>Powered by logic. Supervised by Daijin.</em></p>
</div>
