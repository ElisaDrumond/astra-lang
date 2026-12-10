# Stardust UI — Astra Design System

Status: visual baseline. Theme: cozy space girl, kawaii anime, playful pastel technology. Brand: Astra — Where Code Sparkles. Mascot: Daijin, Chief Sparkle Officer.

## Tokens
| Token | Value |
|---|---|
| Bubblegum Pink | #FF7FB6 |
| Peach | #FFB89E |
| Butter Yellow | #FFE77A |
| Baby Blue | #9ED9FF |
| Lavender | #C9A7FF |
| Deep Purple | #6B4ACB |

Use near-white pink surfaces and dark plum text; pastel colors are accents, not low-contrast body text. Poppins headings, Nunito interface, Fira Code editor with system fallbacks. Rounded cards, subtle shadows, generous spacing, stars and orbit motifs. Use visible focus rings and respect reduced-motion preferences. Optional night theme uses deep purple surfaces rather than gray.

## Components
AppShell, BrandHeader, Navigation, CodeEditor, PipelineStepper, ArtifactTabs, CosmicConsole, TraceTable, AstTree, OptimizationDiff, DiagnosticPanel, DaijinStatus, ExampleCard. Technical labels remain visible alongside themed names. All controls must work by keyboard; errors include line/column and actionable technical text.

## Mascot state mapping
Paths relative to assets/mascot/individual/:
- daijin-welcome.png: idle — Ready for a cosmic adventure?
- daijin-coding.png: processing — Reading your little constellation...
- daijin-confused.png: diagnostic — Oh no! A star is out of place.
- daijin-rocket.png: WASM generation — Preparing for liftoff!
- daijin-success.png: successful execution — Purr-fect execution!
- daijin-excited.png: successful build.
- daijin-sleeping.png: idle/inactivity.
- daijin-cool.png: optional easter egg.
- daijin-love.png: acknowledgments.
- daijin-hug-star.png and daijin-badge.png: decorative use.

Use original brand and character images from assets/brand and assets/characters. See assets/README.md for catalog. Preserve image proportions; use meaningful alt text or empty alt for decorations. Never let animation obscure code or suggest success before execution completes.
