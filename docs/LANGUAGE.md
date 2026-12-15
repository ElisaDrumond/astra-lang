# Astra Language — v0.1 normative reference

Inspired by small imperative languages and C-style blocks. Source extension .astra; case sensitive.

## Lexical rules
Identifiers match [A-Za-z_][A-Za-z0-9_]*; reserved words if, while, print recognized only as whole identifiers. INTEGER matches [0-9]+, decimal including leading zeros; range 0..2147483647. Minus is a separate token. Ignore spaces, tabs, CR, LF and // comments through end of line. Recognize == before =. Tokens: IDENT, INTEGER, IF, WHILE, PRINT, ASSIGN, PLUS, MINUS, STAR, GT, LT, EQ, LPAREN, RPAREN, LBRACE, RBRACE, SEMICOLON, EOF. Reject all other characters. Span convention and error codes in API_CONTRACTS.md.

## EBNF
```ebnf
program    = { statement } EOF ;
statement  = IDENT "=" expression ";"
           | "print" expression ";"
           | "if" "(" condition ")" block
           | "while" "(" condition ")" block ;
block      = "{" { statement } "}" ;
condition  = expression (">" | "<" | "==") expression ;
expression = term { ("+" | "-") term } ;
term       = unary { "*" unary } ;
unary      = "-" unary | primary ;
primary    = INTEGER | IDENT | "(" expression ")" ;
```
Empty program/blocks allowed. No standalone block statement. Comparisons only in conditions; exactly one comparison per condition. Parentheses group arithmetic, not comparisons. Binary arithmetic associates left; unary minus binds most tightly. Semicolons mandatory after assignments and print, absent after control blocks.

## Semantics
All values are signed i32. Arithmetic wraps modulo 2^32; compare signed values. Evaluate operands left to right. Minimum integer can be expressed as -2147483647 - 1. Examples: 2+3*4=14; (2+3)*4=20; 8-3-2=3; 2147483647+1=-2147483648; 65536*65536=0; negating minimum wraps to itself.

Assignment evaluates RHS before writing LHS; first assignment creates a global variable, later assignment updates it. Blocks share runtime environment. Static definite assignment is conservative: validate sequentially, require every read in incoming assigned set; add LHS after validating RHS; validate condition with incoming set; validate body with copy; discard newly assigned names after if/while. Thus x=x+1 fails if x absent, and if (1==1) { x=1; } print x; fails unless x was initialized before the if. Existing variables may be updated inside blocks. This rule intentionally avoids control-flow proofs.

If executes body once when condition true; while reevaluates condition before each iteration. Print emits signed decimal integer and newline. No truthiness coercion or boolean variables. No strings, functions, division, else, break, arrays or floats.

## AST and optimization
Stage 03 clarifies the existing 128-level resource limit with two independent bounds. Active syntax depth starts at zero: entering a control body block, any arithmetic/condition parentheses, or a unary minus adds one until that construct closes. Program, assignment/print wrappers and precedence grammar functions add no syntax level. Condition parentheses close before the following body block opens.

Recursive AST depth is also at most 128: Integer/Variable have depth zero; Unary/Binary/If/While add one to the maximum child depth; Compare, Assign, Print and Program forward the maximum child depth without adding a level (empty lists have depth zero). Parentheses create no extra node. This explicitly includes long left-associated binary chains in the nesting budget, preventing shallow-looking source from producing an unbounded recursive AST. Either bound exceeding 128 reports ASTRA-R003; it does not rebalance operators or change grammar/associativity. Sibling statement count and tree width are not nesting depth. Execution/resource budgets for later stages are unchanged.

Program, Assign, Print, If, While, Integer, Variable, Unary, Binary, Compare; fields and spans per API_CONTRACTS. Fold constant arithmetic bottom-up with identical i32 semantics; optimized Integer nodes may be negative even though source INTEGER tokens are nonnegative. Do not fold variable reads, remove statements or alter control flow. Preserve original spans and original AST. Compare outputs and final state, not source expression text.

## Errors and trace
Fail on invalid characters, range violations, syntax errors and unassigned reads. Runtime resource limits are host errors. Trace every assignment, print and condition evaluation including false loop exit, per API_CONTRACTS. No fabricated partial success.

Stage 05 implements signed i32 arithmetic, comparisons and interpreter execution. The canonical fixture produces output 12,10,8,6,4,2,0, final variables base=3/factor=4/energy=0, and 24 trace events. Stage 06 folds constant arithmetic only; its single canonical fold replaces factor's 2+2 with Integer 4, preserving all execution results and trace events. Stage 07 generates standalone C11 and Python 3 with the same i32 semantics and safe generated identifiers; Stage 08 implements WAT/WASM with the same semantics, including deep control lowering; Stage 09 integrates distribution and Stage 10 adds browser execution.

Host resource clarification: in addition to step/output/trace budgets, cumulative snapshots are limited to 1000000 units (one per record plus one per variable entry, including final variables). Exact completion at any budget is allowed; excess returns ASTRA-R001 without successful partial output. Configuration and semantic execution-boundary errors are ASTRA-R004/R005 respectively. See API_CONTRACTS.md for accounting, spans and validation behavior. Browser timeout enforcement is implemented through terminable workers with a five-second per-request deadline.

---

<div align="center">
  <img src="../assets/brand/astra-footer.png" alt="Astra programmer and Daijin in a cozy cosmic coding space" width="100%">
  <p><em>Powered by logic. Supervised by Daijin.</em></p>
</div>
