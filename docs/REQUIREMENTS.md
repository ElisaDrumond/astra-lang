# Academic Requirements Traceability

Source: Jala University Programming Languages Capstone Final — MiniLang Toolchain. Due December 16, 2026, 23:59; 200 points. Individual English defense, 5–10 minutes. All rows below are planned, not verified.

| ID | Requirement | Planned implementation | Evidence |
|---|---|---|---|
| R01 | Own language, inspiration, syntax and limits | LANGUAGE.md | PDF syntax and example |
| R02 | At least five language features | All eight listed features | Parser/interpreter tests |
| R03 | Three variables, arithmetic, comparison, loop, print | Main fixture | Source and output |
| R04 | Internal representation | Shared AST | AST diagram and actual tree |
| R05 | Interpreter with state trace | Interpreter | Terminal output and trace |
| R06 | C/C++ target in Part 3 | C generator | Complete C and execution |
| R07 | Python/C# target in deliverables and rubric | Python generator | Complete Python and execution |
| R08 | Optimization before/after, equivalence | Constant folding | AST diff and output comparison |
| R09 | WAT/WASM locals, initialization, multiplication, loop, subtraction | WAT generator and WABT | WAT and binary |
| R10 | Execute WASM in browser | Playground worker | Real screenshot and output |
| R11 | Automated interpreter, transpilation, WASM and packaging | npm scripts | Build log and commands |
| R12 | Technical reflection | Report | Five questions answered |
| R13 | PDF with source excerpts, explanation, trace and screenshots | Academic report | Final PDF |
| R14 | English live defense | Short demo and slides | Rehearsed script |

## Rubric priorities
Interpreter correctness and trace; equivalent target code; coherent WAT; automated build; semantics-preserving optimization; reflection linking OOP, compilers, Babel, WebAssembly, bundlers and paradigms.

## Verification
Check arithmetic precedence, reassignment, nested blocks, if false/true, zero and multiple loop iterations, signed comparisons, i32 overflow, invalid syntax, undefined reads, timeout and backend output agreement. Capture only actual executions; keep failed or unavailable checks explicit.

## Reflection prompts
Compare interpreting, transpiling and WASM compilation; explain the hardest stage; identify AST transformation as analogous to Babel; explain build/bundler roles; propose future improvements. Do not invent personal learning outcomes before implementation.
