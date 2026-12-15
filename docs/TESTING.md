# Verification strategy

## Core coverage contract

`npm run test:coverage` measures all production `src/core/**/*.ts` with V8, including untested/new modules. Thresholds are statements 90%, branches 85%, functions 90%, lines 90%. Text, HTML, LCOV and JSON-summary reports go to ignored `coverage/`, outside lint/format inputs. The six exact type-only exclusions are `ast/nodes.ts`, `diagnostic.ts`, `source-span.ts`, `result.ts`, `lexer/token.ts` and `optimizer/optimization.ts` (all relative to src/core). `interpreter/execution.ts` remains included because it exports runtime constants. New executable modules must not be excluded. CI enforces thresholds and retains reports and a job summary.

Stage 07 initial baseline, before target generation: all 322 existing tests passed; statements/lines 98.67%, branches 98.09%, functions 100%. The requested targets were met without lowering thresholds or adding artificial coverage tests.

T01–T14 core and native checks and T16 clean build are verified. T15 has worker-client tests and development-browser screenshots; T17 has static rendering and shortcut/model tests, with full manual browser/accessibility acceptance pending. Earlier stage sections below are historical snapshots, not current outstanding status. Use Vitest for unit and integration tests; real browser verification is mandatory for WASM. Use a deterministic fixture and report actual commands, exit codes, counts and any skipped external checks.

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

## Stage 03 evidence — December 15, 2026

`tests/parser.test.ts` adds 84 deterministic tests for readonly/type-separated AST contracts, all node kinds, the canonical fixture through the actual lexer, precedence and left associativity, unary/grouped expressions, control nesting, empty programs/bodies, comparisons, spans, first-error diagnostics and malformed token streams. T03 checks AST structure only; its numerical predictions have not been executed.

T11 parser cases accept 127/128 syntax levels and exactly 128 binary levels, and reject 129 or combined excess with R003. Inputs with 10000 parentheses/unaries and 20000 arithmetic operands return diagnostics without stack overflow; a balanced 4096-leaf expression and 10000 sibling print statements parse successfully. Mixed syntax and recursive AST depth boundaries are tested. Runtime/worker/output budgets remain pending.

Environment/dependencies are unchanged from Foundation. After correcting one test's off-by-one span expectation and expanding malformed-stream validation, final checks produced:

| Command | Exit code | Actual result |
|---|---|---|
| `npm.cmd run lint` | 0 | No errors or warnings |
| `npm.cmd run format:check` | 0 | All matched files conform |
| `npm.cmd run typecheck` | 0 | Strict checks, including AST type assertions, pass |
| `npm.cmd run test` | 0 | 3 files, 144 tests pass: 84 parser/AST + 59 lexer + 1 Foundation |
| `npm.cmd run build` | 0 | Typecheck and web-only Vite build, 29 modules, dist/web |
| `git diff --check` | 0 | No whitespace errors |

Vitest/Vite required the same sandbox exception as prior stages. Existing 60 tests are preserved. CI success for Foundation/Lexer was reported by the user; Stage 03 CI has not run remotely. No semantic validation, execution, compiler artifacts, integration or new browser evidence is claimed.

## Stage 04 evidence — December 15, 2026

`tests/semantic.test.ts` adds 60 deterministic tests for T05/T06: initialization/reassignment, RHS-before-LHS checks, reads in arithmetic/unary/print/conditions, conservative nested bodies, unchanged incoming assignments, first-error order and original spans, empty programs/blocks, prototype-sensitive and target-language names, deterministic target collection, original Program identity, frozen AST preservation and independent calls. The actual canonical fixture passes lexer, parser and semantic validation with collected names `base`, `factor`, `energy`; no execution is claimed. Parser-approved depth 128 and 10000 sibling updates also validate successfully.

Environment/dependencies are unchanged. All final quality gates passed without implementation/test failures:

| Command | Exit code | Actual result |
|---|---|---|
| `npm.cmd run lint` | 0 | No errors or warnings |
| `npm.cmd run format:check` | 0 | All matched files conform |
| `npm.cmd run typecheck` | 0 | Strict TypeScript checks pass |
| `npm.cmd run test` | 0 | 4 files, 204 tests pass: 60 semantic + all 144 prior tests |
| `npm.cmd run build` | 0 | Typecheck and web-only Vite build, 29 modules, dist/web |
| `git diff --check` | 0 | No whitespace errors |

Vitest/Vite used the same sandbox exception as prior stages. Stage 04 remote CI, security audit, runtime/trace/equivalence checks and browser execution were not run. TD-001–TD-006 were reviewed without unrelated remediation; TD-007 records grouped-read highlighting as a non-blocking limitation of existing AST spans.

## Stage 05 evidence — December 15, 2026

`tests/i32.test.ts` adds 21 unit cases; `tests/interpreter.test.ts` adds 53 frontend-to-interpreter cases. They complete T03 numerical assertions and T07–T10 plus the interpreter part of T11: signed overflow/underflow, precise multiplication, minimum-integer negation, comparisons, nested/global control storage, false/empty bodies, prototype-sensitive names, trace fields/order/spans, frozen independent snapshots/results, unchanged AST, fresh calls and revalidation after AST changes. All 204 earlier tests remain unchanged.

The actual canonical fixture produces output `[12, 10, 8, 6, 4, 2, 0]`, final variables `{base: 3, factor: 4, energy: 0}` and exactly 24 trace events. The test compares every event's step, kind, relevant fields, full snapshot and original span, including the final false loop condition. Execution occurs through the actual lexer, parser and successful semantic validation.

Budget tests cover empty programs with zero limits, invalid limit objects/values, exact step/output/trace completion, the default 10000-output capacity, infinite empty/printing loops and R001 spans. Snapshot accounting succeeds at exactly 1000000 units; separate cases reject a final snapshot or another event beyond capacity without returning a successful partial execution. R004/R005 contract failures are tested. Two initial boundary tests had incorrect expected source offsets; those expectations were corrected before final verification.

Environment/dependencies are unchanged. The branch was created from approved `feature/astra-semantic` at 8405de9 because local main had not incorporated Stage 04; no merge was performed.

| Command | Exit code | Actual result |
|---|---|---|
| `npm.cmd run lint` | 0 | No errors or warnings |
| `npm.cmd run format:check` | 0 | All matched files conform |
| `npm.cmd run typecheck` | 0 | Strict TypeScript checks pass |
| `npm.cmd run test` | 0 | 6 files, 278 tests pass: 21 i32 + 53 interpreter + 204 existing |
| `npm.cmd run build` | 0 | Typecheck and web-only Vite build, 29 modules, dist/web |
| `git diff --check` | 0 | No whitespace errors |

Vitest/Vite used the existing sandbox exception. A stalled sandboxed lint run was interrupted; lint/format/typecheck then passed outside the restricted filesystem sandbox. Earlier lint/typecheck runs also passed. Stage 05 remote CI, security audit, browser timeout/termination and cross-target equivalence were not run. No optimizer, target generation, CLI or playground integration is implemented. TD-008 records heap-profiling follow-up for the structural snapshot safeguard; prior debt remains open.

## Stage 06 evidence — December 15, 2026

`tests/optimizer.test.ts` adds 44 deterministic T12 cases. Coverage includes all arithmetic rules, nested postorder records, signed overflow/underflow and precise multiplication, minimum-integer negation, partial constant subexpressions, preserved Compare/control structures and unreachable bodies, exclusions for variable algebra/propagation, original UTF-16 spans, frozen input, disjoint input/output graphs, no-op/empty programs, repeatability/idempotence and parser-approved depth 128. An infinite loop is transformed without executing it; bounded interpreter results still agree.

Equivalence tests use the actual lexer, parser, validator and interpreter. They compare ordered output, final variables and complete trace events (including steps, kinds, relevant fields, snapshots and original spans). The real canonical fixture folds only factor's `2+2` to Integer 4 and preserves `[12, 10, 8, 6, 4, 2, 0]`, base=3/factor=4/energy=0 and all 24 trace events.

Environment/dependencies are unchanged. Branch feature/astra-optimizer was created from clean main at f12d824. Final verification:

| Command | Exit code | Actual result |
|---|---|---|
| `npm.cmd run lint` | 0 | No errors or warnings |
| `npm.cmd run format:check` | 0 | All matched files conform |
| `npm.cmd run typecheck` | 0 | Strict TypeScript checks pass |
| `npm.cmd run test` | 0 | 7 files, 322 tests pass: 44 optimizer + all 278 existing |
| `npm.cmd run build` | 0 | Typecheck and web-only Vite build, 29 modules, dist/web |
| `git diff --check` | 0 | No whitespace errors |

All npm quality commands ran outside the restricted filesystem sandbox, as supported by previous verification. No failures required correction. Earlier-stage remote CI success was reported by the user; Stage 06 remote CI was not run. Security audit, generated targets, browser/WASM execution and playground visualization remain unverified/unimplemented in this scope. The debt register was reviewed; no new non-blocking finding was identified.

## Stage 07 evidence — December 15, 2026

Added 42 platform-independent generator tests and 35 dedicated native tests: 399 distinct tests in total (364 standard + 35 native), 77 new, preserving all 322 earlier tests. Final runs: 399 passed, 0 failed, 0 skipped. Coverage re-runs the same 364 standard tests; it is not an additional distinct test count. The two suites are isolated by vite.config.ts and vitest.native.config.ts.

The shared 16 fixtures cover both original/optimized ASTs, all arithmetic/comparison operators, overflow/underflow, precise multiplication, minimum negation, nested/empty controls, body-only storage, unused targets, target keywords/helpers/prototype names, reassignment and the canonical source. Four fixtures exercise maximum binary, unary, if and while depth 128. Generator tests verify complete final-newline source, deterministic names/output, frozen AST preservation and typed validation failures. Native harness tests verify cleanup on failure, actual timeout termination and captured-output bounds.

Local native tools: GCC 15.2.0 (MinGW-W64 x86_64-ucrt-posix-seh r7) and Python 3.14.2, discovered via py and resolved to its interpreter executable. cc/clang were absent; Windows python/python3 aliases were unusable, so the verified gcc/py paths were used. With `ASTRA_NATIVE_REQUIRED=1`, all 35 native tests passed. Each of 16 fixtures compiled and ran both C variants with `-std=c11 -Wall -Wextra -Wpedantic -Werror -Wconversion -Wsign-conversion`: 32 successful compilations and binary runs, plus 32 successful Python fixture runs. Ordered native stdout matched both interpreters; final-variable state was compared between interpreters. Canonical stdout was exactly:

```text
12
10
8
6
4
2
0
```

The final newline is asserted. Temporary native files are cleaned, not committed or distributed. No native compiler is needed for the standard tests, coverage or web build. Missing local tools cause explicit skips/reasons; the Ubuntu CI native job requires both tools and forbids skipping them.

Coverage (13 executable core modules, six documented type-only exclusions above):

| Metric | Initial Stage 07 baseline | Final | Enforced threshold |
|---|---|---|---|
| Statements | 98.67% | 98.89% (897/907) | 90% |
| Branches | 98.09% | 98.10% (310/316) | 85% |
| Functions | 100% | 100% (67/67) | 90% |
| Lines | 98.67% | 98.89% (897/907) | 90% |

No threshold was lowered and no executable code was excluded or suppressed. HTML, LCOV, text and JSON-summary reports were generated; coverage/ is ignored by Git, ESLint and Prettier. CI verification, artifact upload and actual-metric job summaries are configured, but Stage 07 remote CI has not run.

Environment: Node.js 22.23.2, npm 10.9.8. Added exact @vitest/coverage-v8 3.2.7 matching Vitest 3.2.7; lockfile comparison found no changed existing package versions and 49 added dependency entries. Initial installation and clean `npm ci --no-audit --no-fund` both succeeded. Final checks ran outside the restricted filesystem sandbox:

| Command | Exit code | Actual result |
|---|---|---|
| `npm.cmd ci --no-audit --no-fund` | 0 | Clean installation, 277 packages |
| `npm.cmd run lint` | 0 | No errors or warnings |
| `npm.cmd run format:check` | 0 | All matched files conform |
| `npm.cmd run typecheck` | 0 | Strict checks pass, including native config/tests |
| `npm.cmd run test` | 0 | 8 files, 364 passed; 0 failed/skipped |
| `npm.cmd run test:coverage` | 0 | 364 passed; all requested coverage thresholds met |
| `npm.cmd run build` | 0 | Typecheck and web-only build; 29 modules, dist/web |
| `npm.cmd run test:native` with required tools | 0 | 1 file, 35 passed; 0 failed/skipped |
| `git diff --check` | 0 | No whitespace errors |

Corrections before final verification: removed an incorrect PRId64 expectation for C programs without print; moved cleanup path validation before finally to satisfy lint; actual Python depth tests exposed redundant-parenthesis and indentation failures. Emission now uses wrapping calls for grouping and static body helpers sharing main's slots, preserving all 128 approved levels. Focused depth runs intentionally filtered unrelated cases; the final complete native run had no skips. TD-009 records the new transitive glob warning; audit/dependency debt was not silently changed. WAT/WASM, CLI distribution, playground integration, browser evidence and security audit remain outside this stage.

## Stage 08 evidence — December 15, 2026

Added 55 standard test cases (21 WAT generation, 4 assembly, 30 WASM runtime), preserving all 399 distinct Stage 07 tests. The final Windows runs reported 419 standard and 35 native tests passed (454 distinct tests total, zero final failures or skips). Coverage reruns the standard suite and is not counted twice.

The 16 shared fixtures verify actual WebAssembly execution of original and optimized ASTs against both interpreters; native C11 and Python verification passed for the same fixtures. The canonical output is [12, 10, 8, 6, 4, 2, 0]. T14 tests cover real binary magic/version, imports/exports, i32 operations, signed comparisons, identifier mangling, depth 128, fresh instances, output caps and assembly/execution diagnostics.

Debugging history: the initial CI attempts failed formatting; subsequent test runs stalled on the maximum-loop-depth fixture during assembly. The canonical focused tests passed. Compact indentation reduced the generated WAT to 43766 characters for the deep fixture, but assembly still returned W001 ("null function or function signature mismatch"). Outlining deep control bodies into private functions with shared private i32 global slots (reset at run entry) resolved the observed failure without reducing the 128-level source limit. The focused original/optimized maximum-loop-depth test then passed in 145 ms locally. The full suite also passed, including a regression for shared assignments and condition reevaluation across outlined bodies. These observations establish the effectiveness of the backend change, not the precise internal cause of the WABT failure.

Local verification reported by the developer on Windows:

| Command | Actual result |
|---|---|
| npm run test | 11 files, 419 passed; 7.35 s |
| npm run test:coverage | 11 files, 419 passed; 10.03 s; all thresholds met |
| npm run test:native | 1 file, 35 passed; 40.81 s; GCC 15.2.0 and Python 3.14.2 |
| npm run build | Command started; completion not shown in the supplied local log |

| Metric | Stage 07 | Stage 08 local | Enforced threshold |
|---|---|---|---|
| Statements | 98.89% | 99.08% | 90% |
| Branches | 98.10% | 97.86% | 85% |
| Functions | 100% | 100% | 90% |
| Lines | 98.89% | 99.08% | 90% |

WASM module coverage: statements 100%, branches 96.49%, functions 100%, lines 100%. The WAT generator achieved 100% in all four metrics. No threshold was lowered.

Remote verification: [Astra quality #24](https://github.com/ElisaDrumond/astra-lang/actions/runs/49640560286) completed successfully for commit 76630b03ae743f0cbf991aed5a40d10f579ee98a, covering npm ci, lint, formatting, typecheck, standard tests, coverage, native verification and the web production build. WABT 1.0.39 is pinned; its installation was verified by CI. The remote development session did not independently run the Windows commands.

T14 is verified in the Node host. Browser worker termination, cancellation, stale-result handling, actual browser execution evidence (T15), CLI distribution (T16), and dependency security audit remain pending. No silent infinite loop is executed on the main test thread.

## Stage 09 evidence — December 15, 2026

Added integration tests for the canonical toolchain artifacts, real WASM output, diagnostic propagation, empty programs, deterministic generation, CLI artifact publication, stale-output removal and preservation of unrelated directories. Ten new standard tests passed in CI #30 (429 standard + 35 native = 464 distinct; 99.11% core line coverage, 97.67% branches, 100% functions). Windows CLI and build generated ten artifacts and separate web output with the canonical output. See [CI #30](https://github.com/ElisaDrumond/astra-lang/actions/runs/49642119857). Build now invokes the CLI before Vite. The CLI uses the existing pinned vite-node 3.2.4 dependency as a direct development dependency instead of introducing a second TypeScript runner. No browser execution evidence is claimed.

## Stage 10–11 release evidence — December 15, 2026

Baseline commit: `6e83aa0b0affa8edf8b9708f32347a286c0cacec`. [Astra quality #49](https://github.com/ElisaDrumond/astra-lang/actions/runs/49655082113) completed both quality and native jobs successfully on Linux.

Stage 10 adds 19 standard tests covering worker client isolation, expected safety diagnostics, numbered editor, standalone guide, syntax highlighting, shortcuts, ZIP archive structure, AST layout and theme/fit helpers. The existing shell test is updated. Total: 448 standard tests across 22 files and 35 native tests across one file, 483 distinct; no failures or skips in the supplied final runs. Coverage reruns the standard suite, not additional tests.

| Gate | Windows evidence | Linux CI #49 |
|---|---|---|
| Clean installation | dependency migration completed | pass |
| Lint / format / typecheck | pass | pass |
| Standard tests | 448 passed, 12.48 s | 448 passed |
| Coverage rerun | 448 passed, 10.75 s after config correction | 448 passed |
| Native tests | 35 passed, 36.13 s; GCC 15.2.0 / Python 3.14.2 | 35 passed |
| Complete build | ten artifacts + web bundle; Vite 4.78 s | ten artifacts + web bundle |
| git diff --check | no output (pass) | not a separate CI step |
| npm audit / npm audit --omit=dev | 0 / 0 reported vulnerabilities | not a separately enforced audit gate |

| Core metric | Windows and CI #49 | Threshold |
|---|---|---|
| Statements | 98.86% | 90% |
| Branches | 96.97% | 85% |
| Functions | 100% | 90% |
| Lines | 99.20% | 90% |

Vitest and coverage provider migrated from 3.2.7 to 5.1.2; coverage accounting differs across provider versions, so historical percentages are not directly comparable. No thresholds were lowered and explicit core includes/exclusions remain unchanged. The removed coverage.all option initially blocked typecheck/build; after removal both passed and coverage stayed at the values above.

Security audit progression: 15 reported affected packages (12 moderate, 1 high, 2 critical) → 7 (5 moderate, 2 critical) after js-yaml 4.3.2 and typescript-eslint 8.76.0 → 0 after Vitest/provider migration. Production audit reported zero before and after. These are local point-in-time audit results, not a guarantee against all vulnerabilities.

Development-browser screenshots supplied by the developer show Daydream and Midnight, AST maps, Star Guide and WASM completion. Earlier Endless Orbit screenshot shows ASTRA-R001. Fake-worker tests verify timeout, cancellation and stale reply handling, but are not end-to-end browser tests. Production preview, actual ZIP extraction, theme reload, complete keyboard/narrow-viewport checks and manual Stop/timeout evidence remain to be captured. Vite warns that WABT's internal fs module is externalized; the bundle succeeds. See technical debt register.

| ID | Test | Expected |
|---|---|---|
| T01 | Lexer keywords, identifiers, comments, CRLF, EOF | Correct kinds and spans |
| T02 | Invalid character and 2147483648 | L001/L002 |
| T03 | 2+3*4; (2+3)*4; 8-3-2; -2*3 | AST grouping and execution 14,20,3,-6 verified |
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
