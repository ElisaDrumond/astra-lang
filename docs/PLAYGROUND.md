# Astra Playground — interaction specification

Status: implemented; automated tests and build pass. Development-browser screenshots show the UI and WASM completion; production-preview and full manual acceptance checks remain pending. Browser-only React application; no backend or accounts. Preserve the approved cozy anime identity and use existing assets, not placeholder emoji as the main mascot.

## Layout
Desktop: header with logo, Playground / Constellations / Star Guide navigation; left example explorer, central editor followed immediately by Cosmic Console and artifact views, right sticky Daijin and analysis panels. At narrow widths stack panels, keep run controls visible, let code scroll within its own pane. The editor uses a native textarea with a synchronized line-number gutter, no wrapping, and diagnostic markers on the relevant line numbers. The original source is always editable and never overwritten by optimization.

## Controls and data
| Control | Behavior |
|---|---|
| Run All | Primary action: build and interpret current source, then execute its binary in a separate worker and compare outputs; stop on build failure or cancellation |
| Run Astra | Validate current source, interpret original, show real output and trace, optimize and generate artifacts |
| Run WASM | Execute the current already assembled binary in a fresh worker, show separate output and equivalence status |
| Reset | Restore selected example, invalidate results and cancel pending run |
| Stop | Terminate active worker and show cancelled state |
| Example selection | Replace editor source and clear previous results |
| Artifact tabs | Display actual tokens, AST, trace, optimization, C, Python, WAT and WASM output |
| Download All | Export the ten current toolchain artifacts as a ZIP archive using STORE (uncompressed) and the local export timestamp, preserving binary WASM bytes |
| Copy/download | Copy displayed text or download actual generated artifact; disable when unavailable |

Use a single canonical source state and revision/request ID. On edit, mark previous artifacts stale or clear them; disable WASM run until a successful current build. Disable conflicting actions while busy except Stop. Separate program stdout from diagnostics and UI messages. Never claim C/Python execution in browser; show generated source only unless external execution evidence exists.

Safety demos (Lost Star and Endless Orbit) explicitly advertise intentional diagnostics. A positive safety message is displayed only when the unchanged example returns its expected diagnostic; technical error details remain visible and WASM execution is not attempted after a failed build.

Ctrl+Enter (Command+Enter on macOS) invokes Run All anywhere in the active Playground, including the editor and artifact panels. It does not start another execution while busy and is inactive in Star Guide. Repeated key events and input composition are ignored.

## States
Idle → running → success/error/cancelled. WASM execution is a separate running state after assembly. Map Daijin welcome/coding/confused/rocket/success to these actual transitions. No fake progress, no artificial delays. Report errors with code, line, column and message; focus diagnostic or select relevant source span where possible. Announce status via polite live region, error via alert. Console output must preserve ordering.

## Views
Syntax Universe: scrollable, zoomable actual AST diagram with Fit to view and a labeled node-category legend for original and optimized ASTs, plus expandable actual AST tree with node type, fields and source span; token list available. Diagram previews are bounded to 180 nodes and 18 levels; full node details and JSON downloads remain available. Star Trail: ordered step table, operation, condition/output and variable snapshot. Stardust: original and optimized expression/code comparison, number of folds and output equivalence. Constellations: canonical, countdown, arithmetic, conditions, Lost Star and Endless Orbit. Star Guide: a separate documentation workspace with nine navigable chapters covering syntax, semantics, compiler stages, optimization, resource limits and language reference. Execution panels and example explorer are absent in guide mode; returning preserves the source and results. Guide navigation is disabled during active execution so Stop remains available. No routing library required.

## Acceptance
A user can load the main fixture, run it, see 12,10,8,6,4,2,0, inspect the trace and generated code, run actual WASM and compare outputs, then edit source and obtain updated results. Invalid source reports a diagnostic; infinite loops can be stopped or timed out. Keyboard access and readable mobile layout are required; animations and theme toggle are secondary.

## Final polish

The native editor overlays a tolerant presentation-only syntax scanner and preserves incomplete/invalid source. Ctrl/Command+Enter triggers Run All across the workspace. Executable guide examples can be loaded into the editor; grammar/architecture illustrations and combined safety examples are not executable actions. Both AST tabs support a constellation diagram and node details, with bounded graphical previews. Download All produces an uncompressed ZIP of ten complete current artifacts with a shared local export timestamp (DOS format, two-second precision); individual downloads remain available. Artifact contents remain deterministic for the same source; ZIP metadata changes with export time. Daydream and Midnight apply to both workspaces, with storage-backed theme preference and safe fallback when storage is blocked.

Manual release checklist: verify production-preview canonical output and equivalence, intentional safety diagnostics, edit/reset invalidation, Stop, keyboard shortcut, guide navigation, ZIP extraction (including binary WASM), theme restoration on reload, and narrow viewport. Automated tests cover selected model/worker/SSR behavior, not the entire browser interaction matrix.

---

<div align="center">
  <img src="../assets/brand/astra-footer.png" alt="Astra programmer and Daijin in a cozy cosmic coding space" width="100%">
  <p><em>Powered by logic. Supervised by Daijin.</em></p>
</div>
