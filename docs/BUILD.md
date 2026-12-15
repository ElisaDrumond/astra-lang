# Build and execution contract

Use Node.js 22.12 or newer within 22.x and npm 10. Foundation provides strict TypeScript, React, Vite and Vitest; Stage 08 adds WABT 1.0.39 as an exact runtime dependency. Exact dependency versions are pinned in package.json and package-lock.json. No Emscripten is needed: WAT is generated directly.

## Current command availability

`npm run test:coverage` uses @vitest/coverage-v8 5.1.2, matching Vitest 5.1.2 after the final security migration. Explicit coverage.include retains untested executable core modules; the obsolete coverage.all option was removed. It enforces statements/lines/functions 90% and branches 85% and writes text, HTML, LCOV and JSON-summary reports to ignored `coverage/`. CI verifies thresholds, uploads the reports and summarizes actual metrics. See TESTING.md for measurement scope and evidence.

Stage 07 adds `npm run test:native`, isolated from the default test/coverage suite and build. It detects cc/gcc/clang and Python 3 (including the Windows py launcher), verifies versions, resolves Python launchers to the interpreter, and compiles/runs original and optimized fixtures. C flags: `-std=c11 -Wall -Wextra -Wpedantic -Werror -Wconversion -Wsign-conversion`. Each fixture uses a fresh OS temporary directory; processes have a 10-second compile/default timeout, 3-second program timeout and 256 KiB captured-output limit. Cleanup verifies the resolved temporary path and runs on success/failure. Dedicated boundary tests use shorter time/output limits. Missing local tools produce explicit skips/reasons; Ubuntu CI sets `ASTRA_NATIVE_REQUIRED=1` and fails if either tool is unavailable. On PowerShell, use `$env:ASTRA_NATIVE_REQUIRED = '1'` before `npm.cmd run test:native` to require tools locally too.

Stage 09 implements `npm run toolchain` and integrates it into `npm run build` between typechecking and Vite. It produces separate dist/toolchain and dist/web directories. Native tools are not build dependencies.

Formatting commands cover the new workspace files. Existing documentation and artwork are excluded to preserve approved content; format changed documentation explicitly when appropriate.

The lockfile uses explicit overrides for `update-browserslist-db` (1.1.3) and `js-yaml` (4.3.2, upgraded from 4.1.1 during final security remediation): the registry advertised newer transitive versions that failed with `ETARGET` during Foundation installation. These pins keep clean installation reproducible.

| Command | Purpose |
|---|---|
| npm ci | Reproduce installation once lockfile exists |
| npm run dev | Vite development server |
| npm run typecheck | TypeScript no-emit checks |
| npm run test | Vitest non-watch execution |
| npm run toolchain | CLI processes examples/main.astra |
| npm run build | Typecheck, toolchain and production web build |
| npm run preview | Serve production web bundle |
| npm run lint | ESLint; zero warnings allowed |
| npm run format:check | Prettier verification |
| npm run test:coverage | V8 core coverage and enforced thresholds |
| npm run test:native | Native C/Python equivalence and isolation |
| npm audit | Full dependency audit |
| npm audit --omit=dev | Production dependency audit |

CLI accepts source path and output directory, defaults to examples/main.astra and dist/toolchain. Use the pinned vite-node 3.2.4 TypeScript runner (retained as a direct development dependency after the Vitest migration) and Node filesystem APIs only in the CLI adapter. Return nonzero for diagnostics/build failures. Generate tokens.json, ast.json, optimized-ast.json, trace.json, output.txt, program.c, program.py, program.wat, program.wasm and optimization.json. UTF-8 text, stable order, deterministic fixture. The CLI clears prior Astra-owned output before compilation and publishes a complete set through a sibling temporary directory. Existing unrelated directories and symbolic-link output paths are rejected. A private `.astra-toolchain` ownership marker accompanies the ten artifacts. Use a new output directory or one previously created by Astra; arbitrary existing directories are not overwritten. Example: `npm run toolchain -- examples/main.astra dist/custom`.

Vite output is dist/web; configure outDir explicitly so it does not erase dist/toolchain. Import original assets through Vite or explicit static copy; verify paths in production preview. Browser WABT assembly runs in worker with bundler-compatible import; release WABT module resources after assembly. Serve via HTTP, not file://.

Native verification examples (when tools installed): cc -std=c11 -Wall -Wextra dist/toolchain/program.c -o astra-demo; run executable; python3 dist/toolchain/program.py. Document Windows equivalents. No native compiler required for npm build. Ignore node_modules, dist, local logs and secrets; keep source, fixtures, lockfile and documentation committed.

## Release verification

The final baseline [Astra quality #49](https://github.com/ElisaDrumond/astra-lang/actions/runs/49655082113) passed clean installation, lint, formatting, typecheck, 448 standard tests, coverage, 35 native tests and complete build. The Windows build generated all ten artifacts and the web bundle (51 modules, 4.78 seconds for Vite). WABT's internal fs import was externalized by Vite for browser compatibility; build succeeded, but production preview execution is still a manual acceptance check. Serve the bundle with `npm run preview`, select First Constellation, Run All, verify both outputs and download the ZIP. Never treat a successful bundle alone as browser runtime proof.

---

<div align="center">
  <img src="../assets/brand/astra-footer.png" alt="Astra programmer and Daijin in a cozy cosmic coding space" width="100%">
  <p><em>Powered by logic. Supervised by Daijin.</em></p>
</div>
