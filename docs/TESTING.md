# Verification strategy

All checks are planned, not executed. Use Vitest for unit and integration tests; real browser verification is mandatory for WASM. Use a deterministic fixture and report actual commands, exit codes, counts and any skipped external checks.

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
