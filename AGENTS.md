# Agent instructions — Astra

Read README.md and every document in docs/ before implementation, plus assets/README.md. Use LANGUAGE.md as authority for semantics, API_CONTRACTS.md for interfaces, BUILD.md for commands, DESIGN_SYSTEM.md and PLAYGROUND.md for UI, TESTING.md for verification and REQUIREMENTS.md for academic coverage. SPECIFICATION.md defines scope; IMPLEMENTATION_PLAN.md defines gates. If documents conflict, report the conflict rather than silently inventing behavior.

Work one gate at a time. Inspect existing files and git status; preserve user work and artwork. Create a short plan, implement, run checks and report exact commands/results, changed files, limitations and suggested conventional commit. Do not push automatically, rewrite history or modify unrelated files. English code/docs; Portuguese academic report; English defense.

Use strict TypeScript, small modules, discriminated unions, immutable AST/trace, explicit diagnostics and deterministic tests. Core imports no React, DOM or Node filesystem APIs. Use i32 semantics consistently, safe identifier mangling and definite assignment. Never eval source. Browser runs in terminable workers with resource limits. No simulated execution or invented screenshots. Do not claim tests passed if unrun. Do not commit secrets, node_modules or dist. Commit lockfile.

Prioritize interpreter, trace, constant folding, both source targets, real WASM, automated build and academic evidence. Preserve approved pastel anime design; no placeholder mascot or generic dark IDE. Defer optional rich editor, animation, dark mode and easter eggs if deadline threatens. No accounts, database, backend or extra language features. If changing a normative rule, update associated specs and tests together.
