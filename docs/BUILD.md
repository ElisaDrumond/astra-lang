# Build and execution contract

Use Node.js 22 LTS and npm 10. Foundation provides strict TypeScript, React, Vite and Vitest; Stage 08 adds WABT 1.0.39 as an exact runtime dependency. Exact dependency versions are pinned in package.json and package-lock.json. No Emscripten needed because WAT will be generated directly.

## Foundation command availability

Stage 07 coverage adds `npm run test:coverage` using @vitest/coverage-v8 3.2.7, matching Vitest 3.2.7. It enforces statements/lines/functions 90% and branches 85% and writes text, HTML, LCOV and JSON-summary reports to ignored `coverage/`. CI verifies thresholds, uploads the reports and summarizes actual metrics. See TESTING.md for measurement scope and evidence.

Stage 07 adds `npm run test:native`, isolated from the default test/coverage suite and build. It detects cc/gcc/clang and Python 3 (including the Windows py launcher), verifies versions, resolves Python launchers to the interpreter, and compiles/runs original and optimized fixtures. C flags: `-std=c11 -Wall -Wextra -Wpedantic -Werror -Wconversion -Wsign-conversion`. Each fixture uses a fresh OS temporary directory; processes have a 10-second compile/default timeout, 3-second program timeout and 256 KiB captured-output limit. Cleanup verifies the resolved temporary path and runs on success/failure. Dedicated boundary tests use shorter time/output limits. Missing local tools produce explicit skips/reasons; Ubuntu CI sets `ASTRA_NATIVE_REQUIRED=1` and fails if either tool is unavailable. On PowerShell, use `$env:ASTRA_NATIVE_REQUIRED = '1'` before `npm.cmd run test:native` to require tools locally too.

Stage 09 implements `npm run toolchain` and integrates it into `npm run build` between typechecking and Vite. It produces separate dist/toolchain and dist/web directories. Native tools are not build dependencies.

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

CLI accepts source path and output directory, defaults to examples/main.astra and dist/toolchain. Use the pinned vite-node 3.2.4 TypeScript runner (already present in the existing lockfile through Vitest) and Node filesystem APIs only in the CLI adapter. Return nonzero for diagnostics/build failures. Generate tokens.json, ast.json, optimized-ast.json, trace.json, output.txt, program.c, program.py, program.wat, program.wasm and optimization.json. UTF-8 text, stable order, deterministic fixture. The CLI clears prior Astra-owned output before compilation and publishes a complete set through a sibling temporary directory. Existing unrelated directories and symbolic-link output paths are rejected. A private `.astra-toolchain` ownership marker accompanies the ten artifacts. Use a new output directory or one previously created by Astra; arbitrary existing directories are not overwritten. Example: `npm run toolchain -- examples/main.astra dist/custom`.

Vite output is dist/web; configure outDir explicitly so it does not erase dist/toolchain. Import original assets through Vite or explicit static copy; verify paths in production preview. Browser WABT assembly runs in worker with bundler-compatible import; release WABT module resources after assembly. Serve via HTTP, not file://.

Native verification examples (when tools installed): cc -std=c11 -Wall -Wextra dist/toolchain/program.c -o astra-demo; run executable; python3 dist/toolchain/program.py. Document Windows equivalents. No native compiler required for npm build. Ignore node_modules, dist, local logs and secrets; keep source, fixtures, lockfile and documentation committed.

---

<div align="center">
  <img src="../assets/brand/astra-footer.png" alt="Astra programmer and Daijin in a cozy cosmic coding space" width="100%">
  <p><em>Powered by logic. Supervised by Daijin.</em></p>
</div>
