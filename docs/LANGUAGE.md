# Astra Language Reference — v0.1

Status: proposed specification. Inspired by small imperative languages and C-style blocks.

## Grammar (EBNF)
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

Identifiers: ASCII letters or underscore followed by letters, digits or underscores; case sensitive. Keywords: if, while, print. Decimal integer tokens contain digits only. Ignore whitespace and // line comments. Semicolons required. Multiplication precedes addition/subtraction; binary operators of equal precedence associate left. Comparisons are only conditions; no chained comparisons. Parentheses group arithmetic.

## Semantics
Values are signed 32-bit integers. Arithmetic wraps modulo 2^32 with signed interpretation; comparisons are signed. Literal tokens must fit 0..2147483647; express minimum integer as -2147483647 - 1. Unary minus wraps. Assignment creates or updates a program-global variable; blocks do not create scopes. Evaluate operands left to right. Reading a variable before assignment is rejected by conservative definite-assignment validation: sequential assignments add names; if/while bodies inherit incoming names but do not guarantee new names outside the block. Condition is evaluated before each while iteration. Print emits one decimal signed integer per line. No else, break, functions, division, strings or implicit declarations beyond assignment.

## AST
Program(statements); Assign(name, value); Print(value); If(condition, body); While(condition, body); Integer(value); Variable(name); Unary(operator, operand); Binary(operator, left, right); Compare(operator, left, right). Each node has a source span (start/end offset, line and column). Preserve spans during optimization.

## Trace and errors
Record ordered events for assignments, prints and condition evaluations, including source span, variable snapshot, optional output and condition result. Snapshots are copies. Invalid character, invalid syntax and uninitialized variable are distinct diagnostics. Browser runs enforce a configurable execution budget; exceeding it is a host execution error, not a new language feature.

## Example
```astra
stars = 3;
boost = 2 + 2;
energy = stars * boost;
while (energy > 0) {
  print energy;
  energy = energy - 2;
}
```
Expected output: 12, 10, 8, 6, 4, 2.
