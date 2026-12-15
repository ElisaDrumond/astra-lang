# Astra — Technical debt and audit follow-up

This register tracks non-blocking findings from development and audits. Fix blockers immediately within the authorized scope; defer other work to the final integration and quality review (Stage 11 in the session roadmap), unless explicitly prioritized earlier. Priorities reflect impact, not implementation order.

## Open register

| ID | Origin | Finding / evidence | Priority | Status | Proposed resolution |
|---|---|---|---|---|---|
| TD-001 | Foundation | Local npm security audit stalled and was not verified; clean installation succeeded with audit disabled. | Medium | Open | Run npm audit, assess actual findings and remediate relevant vulnerabilities. |
| TD-002 | Foundation | npm reported ESLint 9.39.5 as unsupported during installation; lint passes. | Medium | Open | Investigate the warning and verify compatible supported versions before changing dependencies. |
| TD-003 | Foundation | Overrides for update-browserslist-db and js-yaml were introduced after registry ETARGET errors. | Low | Open | Recheck registry availability and compatibility; remove overrides only if clean installation and checks still pass. |
| TD-004 | Lexer | readonly contracts provide compile-time immutability, not runtime freezing. No defect demonstrated. | Low | Open | Assess whether runtime immutability is necessary for tokens, AST and trace snapshots; avoid unnecessary freezing. |
| TD-005 | Parser | token-stream.ts repeats lexical rules and fixed lexemes from the lexer. | Medium | Open | Centralize appropriate definitions without introducing coupling; preserve token validation and run regression tests. |
| TD-006 | Documentation | Stage evidence contains historical statements about remote CI not yet running; Foundation and Lexer CI success was confirmed after push. | Medium | Open | Add actual remote run links/results without misrepresenting earlier local evidence. |
| TD-007 | Semantic validation | Parenthesized Variable spans are widened by the existing parser contract; S001 highlights the complete group in `print ((missing));` (offsets 6–17), not only the identifier. Verified in tests/semantic.test.ts. | Low | Open | At final integration, assess whether diagnostics need a separate identifier span while preserving grouped AST spans. Current highlighting remains accurate to the Variable node and does not affect validation. |
| TD-008 | Interpreter | The fixed 1000000 snapshot-unit safeguard bounds retained records/entries, not exact heap bytes. Boundary tests pass; JavaScript object overhead varies by engine. | Low | Open | Profile actual worker heap/resource use during integration and assess whether this structural budget needs calibration. Keep existing accounting explicit and regression-tested. |
| TD-009 | Coverage infrastructure | Installing the required @vitest/coverage-v8 3.2.7 emitted an npm deprecation/security warning for transitive glob 10.5.0. No audit finding was established in this stage. | Medium | Open | Assess the actual dependency advisory during TD-001 audit and a compatible provider/Vitest upgrade path; preserve the required exact provider match and reproducible lockfile. |

Stage 04 review (December 15, 2026): TD-001–TD-006 remain open; no unrelated debt was remediated or marked verified. TD-007 is non-blocking and deferred for assessment during final integration.

Stage 05 review (December 15, 2026): TD-001–TD-007 remain open. Runtime Execution/trace/snapshots are now frozen and tested; TD-004 still applies to existing token/AST contracts, so it is not marked resolved. TD-008 is non-blocking and scheduled for final integration assessment. Browser timeout/termination is still intentionally outside the core interpreter stage.

Stage 06 review (December 15, 2026): TD-001–TD-008 remain open; no new non-blocking finding was identified. Optimizer AST/records use readonly contracts and disjoint input/output graphs, without extending the scope to resolve TD-004 or other existing debt. No unverified fixes are claimed.

Stage 07 review (December 15, 2026): TD-001–TD-008 remain open; TD-009 records the new transitive dependency warning. No unrelated dependency, parser or immutability debt was silently remediated. The generator APIs remain strings with an explicit typed contract-error boundary; no source-language feature was added.

Stage 08 implementation review (December 15, 2026): TD-001–TD-009 remain open; no unrelated debt resolved. Browser worker isolation and its timeout evidence remain an explicit integration requirement, not a completed runtime safeguard.

Stage 08 final review (December 15, 2026): the deep-control assembly blocker was corrected and verified by 454 passing local tests and CI #24. TD-001–TD-009 remain open; no unrelated debt was marked resolved. Browser isolation and actual browser evidence remain required integration work.

Stage 09 implementation review: TD-001–TD-009 remain open. CLI uses the already locked vite-node runner instead of adding tsx; no unrelated dependency upgrade was made. Verification remains pending.

## Maintenance

Append findings with stable TD identifiers, origin, evidence, priority, status and proposed resolution. Use Open, In progress, Resolved or Deferred. For resolved items, record the implementing commit and actual verification; for deferred items, document the reason and residual risk. Do not duplicate existing entries.

## Final integration checklist

- Review every open debt item and resolve or explicitly justify deferral.
- Review module boundaries, duplication, dead code, naming and readability.
- Verify security, dependency compatibility and resource limits.
- Verify accessibility, responsiveness and design consistency.
- Run integration and regression tests, including interpreter/optimized/C/Python/WASM equivalence.
- Verify clean installation, complete toolchain build and actual browser WASM execution.
- Consolidate technical documentation, CI evidence, academic traceability and report/defense evidence.
- Record actual checks, failures, skipped checks and remaining limitations.

---

<div align="center">
  <img src="../assets/brand/astra-footer.png" alt="Astra programmer and Daijin in a cozy cosmic coding space" width="100%">
  <p><em>Powered by logic. Supervised by Daijin.</em></p>
</div>
