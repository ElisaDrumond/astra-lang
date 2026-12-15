# Build and execution contract

Proposed commands; not runnable until implementation. Use Node.js 22 LTS, npm, strict TypeScript, React, Vite, Vitest and WABT. Pin compatible package versions in package.json and commit package-lock.json. Record exact installed versions in evidence. No Emscripten needed because WAT is generated directly.

| Command | Purpose |
|---|---|
| npm ci | Reproduce installation once lockfile exists |
| npm run dev | Vite development server |
| npm run typecheck | TypeScript no-emit checks |
| npm run test | Vitest non-watch execution |
| npm run toolchain | CLI processes examples/main.astra |
| npm run build | Typecheck, toolchain and production web build |
| npm run preview | Serve production web bundle |

CLI accepts source path and output directory, defaults to examples/main.astra and dist/toolchain. Use a TypeScript CLI runner (tsx) and Node filesystem APIs only in adapter. Return nonzero for diagnostics/build failures. Generate tokens.json, ast.json, optimized-ast.json, trace.json, output.txt, program.c, program.py, program.wat, program.wasm and optimization.json. UTF-8 text, stable order, deterministic fixture. Never leave stale artifacts masquerading as successful output: generate in temporary directory and publish only on success, or clear target before generation and report failure.

Vite output is dist/web; configure outDir explicitly so it does not erase dist/toolchain. Import original assets through Vite or explicit static copy; verify paths in production preview. Browser WABT assembly runs in worker with bundler-compatible import; release WABT module resources after assembly. Serve via HTTP, not file://.

Native verification examples (when tools installed): cc -std=c11 -Wall -Wextra dist/toolchain/program.c -o astra-demo; run executable; python3 dist/toolchain/program.py. Document Windows equivalents. No native compiler required for npm build. Ignore node_modules, dist, local logs and secrets; keep source, fixtures, lockfile and documentation committed.

---

<div align="center">
  <img src="../assets/brand/astra-footer.png" alt="Astra programmer and Daijin in a cozy cosmic coding space" width="100%">
  <p><em>Powered by logic. Supervised by Daijin.</em></p>
</div>
