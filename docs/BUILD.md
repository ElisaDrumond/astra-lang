# Build and execution contract

Use Node.js 22 LTS and npm 10. Foundation provides strict TypeScript, React, Vite and Vitest; WABT is deferred to Stage 08. Exact dependency versions are pinned in package.json and package-lock.json. No Emscripten needed because WAT will be generated directly.

## Foundation command availability

Stage 07 coverage adds `npm run test:coverage` using @vitest/coverage-v8 3.2.7, matching Vitest 3.2.7. It enforces statements/lines/functions 90% and branches 85% and writes text, HTML, LCOV and JSON-summary reports to ignored `coverage/`. CI verifies thresholds, uploads the reports and summarizes actual metrics. See TESTING.md for measurement scope and evidence.

Stage 01 provides `dev`, `lint`, `format`, `format:check`, `typecheck`, `test`, `build` and `preview`. Its build runs typechecking and the production web build into `dist/web` only. `toolchain` is intentionally unavailable until Stage 08; no compiler artifacts are generated yet. The table below preserves the final command contract, including the eventual toolchain step in `build`.

Formatting commands cover the new workspace files. Existing documentation and artwork are excluded to preserve approved content; format changed documentation explicitly when appropriate.

The lockfile uses explicit overrides for `update-browserslist-db` (1.1.3) and `js-yaml` (4.1.1): the registry advertised newer transitive versions that failed with `ETARGET` during Foundation installation. These pins keep clean installation reproducible.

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
