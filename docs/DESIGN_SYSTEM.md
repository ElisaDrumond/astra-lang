# Stardust UI

Approved direction: cozy space girl, kawaii anime, pastel technology. Astra — Where Code Sparkles. Daijin — Chief Sparkle Officer. Use actual artwork from assets, especially mascot/individual, brand and characters. No generic replacement art.

## Tokens
| Token | Value |
|---|---|
| Bubblegum Pink | #FF7FB6 |
| Peach | #FFB89E |
| Butter Yellow | #FFE77A |
| Baby Blue | #9ED9FF |
| Lavender | #C9A7FF |
| Deep Purple / primary | #6B4ACB |
| Surface | #FFF9FC |
| Background | #F7EDFF |
| Text | #45316E |
| Success surface | #DFF5E8 |
| Warning surface | #FFE77A |
| Error surface | #FFDBE8 |
| Primary hover | #5938B5 |
| Primary pressed | #482A96 |
| Disabled surface | #CBBDE0 |

Use semantic CSS custom properties; dark text on light pastel surfaces. Verify text contrast (target WCAG AA), including syntax colors and disabled controls; no color-only statuses. Poppins headings, Nunito UI, Fira Code monospace with fallbacks. Proposed size scale: 12 metadata, 14 UI/code, 16 body, 20 section, 28 hero (px); code line height 1.6. Spacing 4/8/12/16/24/32/48px; radius 8/12/16/24/32px; subtle lavender shadows. Visible focus outline, hover/pressed/disabled states, minimum 44px touch targets where practical.

## Components
AppShell and BrandHeader: logo, navigation, pastel gradient accents. CodeEditor: editable monospace surface, line numbers where practical, clear focus; dark plum text, deep pink keywords, plum identifiers, blue numeric literals, muted comments; ensure contrast. PipelineStepper: actual stages only. ArtifactTabs: keyboard accessible and selected state. CosmicConsole: deep purple surface, light text, separate diagnostics. TraceTable: scrollable with headers. AstTree: nested expandable nodes plus original/optimized constellation maps, labeled categories and zoom/Fit to view. OptimizationDiff: before/after and clear labels. DiagnosticPanel: code, span and technical message. ExampleCard: name and description. DaijinStatus: image, message and actual state. Layout and flows in PLAYGROUND.md.

## Mascot mapping
Relative to assets/mascot/individual/:
- daijin-welcome.png — idle; Ready for a cosmic adventure?
- daijin-coding.png — processing; Reading your little constellation...
- daijin-confused.png — error; Oh no! A star is out of place.
- daijin-rocket.png — WASM running; Preparing for liftoff!
- daijin-success.png — execution success; Purr-fect execution!
- daijin-excited.png — completed build.
- daijin-sleeping.png — optional idle.
- daijin-cool.png — optional easter egg.
- daijin-love.png — acknowledgement.
- daijin-hug-star.png, daijin-badge.png — decorations.

Use original proportions; decorative stickers get empty alt text, meaningful art descriptive alt. Keep code legible, no decoration behind text. Respect prefers-reduced-motion. Daydream Stardust is the default light theme. Midnight Stardust is selectable in the header and uses plum surfaces (#21182F background, #30223F panels), bright pink keywords (#FF91C3), baby blue numbers (#9ED9FF) and lavender operators. Theme preference is stored locally when browser storage is available and does not modify source or results; optional animations never block interaction. Use assets/brand/astra-footer.png as the panoramic documentation footer; preserve the original character artwork for other uses.

---

<div align="center">
  <img src="../assets/brand/astra-footer.png" alt="Astra programmer and Daijin in a cozy cosmic coding space" width="100%">
  <p><em>Powered by logic. Supervised by Daijin.</em></p>
</div>
