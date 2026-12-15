# Agent instructions — Astra

Read README.md and every document in docs/ before implementation, plus assets/README.md. Use LANGUAGE.md as authority for semantics, API_CONTRACTS.md for interfaces, BUILD.md for commands, DESIGN_SYSTEM.md and PLAYGROUND.md for UI, TESTING.md for verification and REQUIREMENTS.md for academic coverage. SPECIFICATION.md defines scope; IMPLEMENTATION_PLAN.md defines gates. If documents conflict, report the conflict rather than silently inventing behavior.

Work only on the gate explicitly requested in the current session. Inspect existing files and git status; preserve user work and artwork. Create a short plan, implement, run checks, inspect the diff, and create small local Conventional Commits for coherent verified increments. Report exact commands/results, changed files, limitations and commit hashes. Stop after the requested gate; never start the next gate without explicit instruction. Do not push automatically, merge, rewrite history or modify unrelated files. English code/docs; Portuguese academic report; English defense.

Use strict TypeScript, small modules, discriminated unions, immutable AST/trace, explicit diagnostics and deterministic tests. Core imports no React, DOM or Node filesystem APIs. Use i32 semantics consistently, safe identifier mangling and definite assignment. Never eval source. Browser runs in terminable workers with resource limits. No simulated execution or invented screenshots. Do not claim tests passed if unrun. Do not commit secrets, node_modules or dist. Commit lockfile.

Prioritize interpreter, trace, constant folding, both source targets, real WASM, automated build and academic evidence. Preserve approved pastel anime design; no placeholder mascot or generic dark IDE. Defer optional rich editor, animation, dark mode and easter eggs if deadline threatens. No accounts, database, backend or extra language features. If changing a normative rule, update associated specs and tests together.

## Engineering standards

- Prefer modular architecture, separation of concerns, single responsibility, high cohesion and low coupling. Apply SOLID, DRY, KISS and YAGNI pragmatically; avoid unnecessary abstractions, generic utility dumping grounds and circular dependencies.
- Keep core, CLI, browser workers and React UI separate. Use explicit typed contracts, pure functions where practical, immutable data and meaningful English names. Avoid `any`, unsafe casts, magic numbers, duplicated arithmetic semantics and unnecessary mutable state.
- Use kebab-case for directories and TypeScript files, PascalCase for React component files, camelCase for functions/variables, PascalCase for types/classes/interfaces, UPPER_SNAKE_CASE for true constants, and use-prefixed React hooks. Test files use .test.ts or .test.tsx.
- Configure EditorConfig, Prettier and ESLint during foundation: two-space indentation, single quotes, semicolons, trailing commas where supported, preferred 100-character line width, UTF-8, LF, final newline and no trailing whitespace. Keep formatting changes scoped to relevant files. Do not reformat approved artwork or unrelated existing documentation.
- Use semantic CSS custom properties and existing Stardust design tokens for spacing, colors, typography, radii and shadows. Keep components focused, accessible and responsive; verify keyboard interactions and contrast. Preserve existing artwork and proportions.

## Session scope and Git workflow

- At session start, inspect branch, status and recent commits; reuse the existing development branch if appropriate. Create a dedicated development branch from the current base only if needed. Preserve all user changes; never reset or stash them without permission.
- Work within the explicitly requested gate or smaller task. Read the normative docs before initial implementation; in subsequent sessions consult relevant contracts and changed decisions rather than repeatedly consuming context with unchanged material. Do not skip relevant requirements.
- Keep plans and summaries concise. Do not spend tokens generating speculative code, duplicate documentation, broad refactors or optional features. If context or resources are limited, finish a coherent increment, record what remains and stop.
- Group related changes across multiple files into a single logical commit. Commit boundaries must reflect intent, not file count. Never create one commit per file when all changes belong to the same task (for example, applying the same footer to multiple documents).
- Use small, atomic local Conventional Commits (feat, fix, refactor, test, docs, style, perf, build, ci, chore), with English imperative subjects and meaningful scopes where useful. Include relevant tests with functional changes where practical. Inspect staged files; never stage unrelated user changes or secrets.
- Run relevant checks before each commit; do not commit known broken increments as successful. Local intermediate commits for the authorized task are permitted without repeated approval. Never push, merge, force-push, delete branches or rewrite history without explicit permission.
- Maintain V8 core coverage with `npm run test:coverage` alongside test counts at each gate. All executable src/core TypeScript files, including untested/new modules, must remain included. Exclude only documented type-only files; do not suppress executable lines to improve metrics. Enforce statements 90%, branches 85%, functions 90% and lines 90%; record actual metrics, exclusions and any explicitly justified threshold change. Preserve CI coverage reports and summary.

## Quality gates and evidence

- Establish reproducible npm scripts for lint, format:check, typecheck, test, toolchain and build as the corresponding functionality becomes available; preserve the BUILD.md command contract. Pin compatible dependencies and commit package-lock.json; use npm ci for clean verification.
- Add deterministic unit/integration tests alongside implementation, including negative and boundary cases, regression tests and cross-target equivalence per TESTING.md. Run applicable checks at each gate and the full available suite before reporting the gate complete. Configure GitHub Actions for clean installation and applicable quality checks once scripts are ready.
- Maintain requirement-to-test/evidence traceability in REQUIREMENTS.md as features are verified. Distinguish planned, implemented and verified behavior. Record actual commands, exit codes, test counts and skipped checks; do not fabricate evidence. Update relevant docs only when behavior or contracts change.
- End each session with a concise summary of completed scope, checks/results, commit hashes, blockers and the next recommended gate. Do not implement that next gate until asked.

## Technical debt and final integration

- Consult docs/TECHNICAL_DEBT.md at the start of each gate. Record newly identified non-blocking defects, risks, limitations and deferred improvements there before ending the session, using stable IDs and concise evidence, priority, status and proposed resolution. Avoid duplicate entries.
- Fix blockers affecting correctness, security, required academic functionality or applicable quality gates within the current authorized scope; if blocked, report the issue explicitly. Never defer a known blocker merely to keep the schedule.
- Defer non-blocking improvements to the final integration and quality review unless explicitly authorized earlier. Do not expand the current gate to resolve unrelated debt.
- At final integration, review every open item, resolve or explicitly justify deferral, and record actual verification evidence before marking an item resolved. Never claim an unverified fix.
- Group related debt-register updates with the relevant implementation/evidence commit; do not create a commit per entry.
