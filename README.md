<div align="center">
<img src="assets/brand/astra-logo.png" alt="Astra" width="360">
<h1>Astra Language</h1>
<p><em>Where Code Sparkles ✦</em></p>
<p>A cozy, playful educational language and toolchain.</p>
<img src="assets/mascot/individual/daijin-welcome.png" alt="Daijin, astronaut cat" width="140">
</div>

## About
Astra demonstrates lexical analysis, recursive descent parsing, AST interpretation, constant folding, source-to-source translation and WebAssembly. Individual Programming Languages capstone at Jala University by Elisa Samara de Jesus Viana Drumond.

**Status:** Stage 08 adds direct WAT generation, WABT binary assembly and WebAssembly execution to the previously verified frontend, interpreter, optimizer and C/Python generators. Stage 08 is verified locally and in CI (454 distinct tests passed; 99.08% core line coverage). Stage 09 adds CLI distribution and automated build; verification is pending. Browser playground remains planned.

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

## Foundation workflow
Use Node.js 22 and npm 10: `npm ci`, `npm run test`, `npm run build`, `npm run dev`. On PowerShell systems that block `npm.ps1`, use `npm.cmd`. The build now generates ten toolchain artifacts in dist/toolchain and the web bundle in dist/web. Use `npm run toolchain -- [source.astra] [output-directory]` for a custom source and destination. See [BUILD.md](docs/BUILD.md).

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
- [Agent instructions](AGENTS.md)
- [Assets](assets/README.md)

---

<div align="center">
  <img src="assets/brand/astra-footer.png" alt="Astra programmer and Daijin in a cozy cosmic coding space" width="100%">
  <p><em>Powered by logic. Supervised by Daijin.</em></p>
</div>
