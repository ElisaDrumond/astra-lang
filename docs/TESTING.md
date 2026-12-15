# Verification strategy

T01 and T02 are verified for Stage 02; T03–T17 remain planned. Use Vitest for unit and integration tests; real browser verification is mandatory for WASM. Use a deterministic fixture and report actual commands, exit codes, counts and any skipped external checks.

## Stage 01 evidence — December 15, 2026

Environment: Windows, Node.js 22.23.2, npm 10.9.8. Exact installed dependencies are pinned in package.json and package-lock.json; `npm.cmd ls --depth=0` exited 0 with no missing or invalid dependencies.

| Command | Exit code | Actual result |
|---|---|---|
| `npm.cmd ci --no-audit --no-fund` | 0 | Clean installation, 228 packages |
| `npm.cmd run lint` | 0 | No lint errors or warnings |
| `npm.cmd run format:check` | 0 | All matched files conform |
| `npm.cmd run typecheck` | 0 | Strict TypeScript checks pass |
| `npm.cmd run test` | 0 | 1 file, 1 infrastructure smoke test passes |
| `npm.cmd run build` | 0 | Typecheck and Vite production bundle in dist/web; 29 modules transformed |
| `git diff --check` | 0 | No whitespace errors |

The smoke test server-renders the actual React entry component and checks its heading and availability message. It does not verify browser interaction or language execution. Vitest and Vite required execution outside the restricted filesystem sandbox to load the bundled configuration.

The unmodified `npm.cmd ci` was interrupted while registry audit requests stalled; clean installation was repeated successfully with audit and funding requests disabled. Security audit is not verified. npm reports ESLint 9.39.5 as unsupported; lint itself passes. Initial installs failed with registry `ETARGET` errors before the documented dependency overrides and clean reinstall. GitHub Actions is configured but has not been run remotely. No language tests, native target checks, compiler artifacts or WASM/browser evidence exist at this stage.

## Stage 02 evidence — December 15, 2026

`tests/lexer.test.ts` verifies T01/T02 with 59 deterministic cases: every token kind, the actual canonical fixture, keyword boundaries/case, decimal limits and leading zeros, separate minus, equality precedence, whitespace/comments, LF/CRLF/lone CR, tabs, UTF-16 offsets, EOF, invalid characters, full diagnostic spans and first-error behavior. Source-size cases cover 99999, 100000 and oversized inputs, including supplementary characters; the source-size part of T11 is verified, while nesting/runtime/worker limits remain planned.

Environment and dependency versions are unchanged from Foundation. Final verification after correcting two strict-lint errors in numeric message interpolation:

| Command | Exit code | Actual result |
|---|---|---|
| `npm.cmd run lint` | 0 | No errors or warnings |
| `npm.cmd run format:check` | 0 | All matched files conform |
| `npm.cmd run typecheck` | 0 | Strict TypeScript checks pass |
| `npm.cmd run test` | 0 | 2 files, 60 tests pass: 59 lexer + 1 Foundation |
| `npm.cmd run build` | 0 | Typecheck and web-only Vite bundle in dist/web; 29 modules transformed |
| `git diff --check` | 0 | No whitespace errors |

Vitest and Vite ran outside the restricted filesystem sandbox, as in Foundation. No dependency installation or audit was required in Stage 02. The canonical fixture was tokenized, not executed. No parser, AST, semantic validation, interpreter, compiler artifacts, playground integration or browser evidence is implemented by this stage. CI is configured to run these checks but was not run remotely.

| ID | Test | Expected |
|---|---|---|
| T01 | Lexer keywords, identifiers, comments, CRLF, EOF | Correct kinds and spans |
| T02 | Invalid character and 2147483648 | L001/L002 |
| T03 | 2+3*4; (2+3)*4; 8-3-2; -2*3 | 14,20,3,-6 |
| T04 | Missing semicolon, brace, chained comparison | Parser diagnostic |
| T05 | Read before assignment, self assignment on new name | S001 |
| T06 | Assignment inside if/while then read outside | Reject unless initialized before block |
| T07 | Reassignment, nested if/while, zero iterations | Expected output and final state |
| T08 | Main fixture | 12,10,8,6,4,2,0; final energy=0 |
| T09 | Trace snapshots | Ordered, immutable, includes false exit condition |
| T10 | Overflow: 2147483647+1; 65536*65536; unary minimum | -2147483648,0,-2147483648 |
| T11 | Infinite loop, source/depth/output limits | Bounded diagnostic, UI responsive |
| T12 | Constant folding nested/unary/overflow | New AST, preserved spans, same output/state |
| T13 | C/Python generation, reserved target names | Valid complete source; identical output when executed |
| T14 | WAT assembly and WASM import/export | Valid binary; same output |
| T15 | Browser real WASM, error/reset/stale state/stop | Correct state and no stale success |
| T16 | npm build from clean checkout | Separate artifacts and web bundle |
| T17 | Keyboard and narrow viewport | Accessible controls and readable panels |

Use parameterized valid fixtures across original interpreter, optimized interpreter, generated C, Python and WASM. Compare ordered integer output; compare final variable state for both interpreters. Native compiler checks require an available C compiler and Python 3; skip explicitly with reason if missing, never mark as pass. Run with timeout and compare normalized newline-delimited stdout. Test identifiers such as int, class, constructor and __proto__ to detect name collisions. Capture real terminal build/test logs, browser WASM run, trace and optimization view for report. Do not fabricate screenshots.

Definition of done: typecheck, unit tests, build and manual browser evidence completed or failures explicitly tracked; academic requirement IDs updated with evidence references.

---

<div align="center">
  <img src="../assets/brand/astra-footer.png" alt="Astra programmer and Daijin in a cozy cosmic coding space" width="100%">
  <p><em>Powered by logic. Supervised by Daijin.</em></p>
</div>
