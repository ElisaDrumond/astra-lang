import { useState } from 'react';
import daijin from '../../assets/mascot/individual/daijin-cool.png';

const CHAPTERS = [
  {
    title: 'Getting started',
    intro: 'Your first constellation',
    body: 'Astra is a small, case-sensitive imperative language for exploring how programming languages work. Save source files with the .astra extension. A program is a sequence of statements; even an empty program is valid.',
    code: 'base = 3;\nfactor = 2 + 2;\nprint base * factor;',
    note: 'Output: 12. Run All in the Playground to see the interpreter and actual WebAssembly outputs side by side.',
  },
  {
    title: 'Variables & tokens',
    intro: 'Give your stars a name',
    body: 'Assign a value before reading a variable. The first assignment creates a global variable; subsequent assignments update it. Identifiers start with an ASCII letter or underscore, followed by letters, digits or underscores. if, while and print are reserved lowercase keywords. Decimal literals range from 0 to 2147483647; leading zeros are allowed. Spaces, tabs, newlines and // comments are ignored.',
    code: '// A little constellation\nstars = 007;\n_stars2 = stars + 1;\nprint _stars2;',
    note: 'Output: 8. Names are case sensitive; stars and Stars are different variables.',
  },
  {
    title: 'Arithmetic & integers',
    intro: 'The mathematics of starlight',
    body: 'All values are signed 32-bit integers. Unary minus has highest precedence, then multiplication, then addition and subtraction. Binary arithmetic associates left; parentheses override grouping. Arithmetic wraps modulo 2^32, so overflow is intentional and consistent across targets.',
    code: 'print 2 + 3 * 4;\nprint (2 + 3) * 4;\nprint 8 - 3 - 2;\nprint 2147483647 + 1;',
    note: 'Outputs: 14, 20, 3, -2147483648. Write the minimum integer as -2147483647 - 1.',
  },
  {
    title: 'Conditions & loops',
    intro: 'Navigate your universe',
    body: 'An if body runs once if its condition is true. A while body repeats while its condition is true, reevaluating it before each iteration. Conditions require exactly one signed comparison: >, < or ==. Use parentheses around the condition and braces around the body. Assignments and print require semicolons; control blocks do not.',
    code: 'energy = 3;\nwhile (energy > 0) {\n  print energy;\n  energy = energy - 1;\n}\nif (energy == 0) { print 0; }',
    note: 'Outputs: 3, 2, 1, 0. No truthiness coercion, else or break.',
  },
  {
    title: 'Definite assignment',
    intro: 'Know what is initialized',
    body: 'The semantic validator checks every variable read before execution. Blocks share the runtime environment, but new names assigned only inside a conditional or loop are not considered definitely assigned afterward. Astra deliberately does not try to prove that a branch executes.',
    code: 'x = 0;\nif (1 == 1) { x = 7; }\nprint x;\n// if (1 == 1) { y = 1; }\n// print y;  // ASTRA-S001 if uncommented',
    note: 'Output: 7. Initialize y before the block to make the commented example valid.',
  },
  {
    title: 'Compiler journey',
    intro: 'From source to executable code',
    body: 'The lexer creates tokens with source spans. The recursive-descent parser constructs an abstract syntax tree (AST), which the semantic validator checks. The interpreter evaluates the original AST and records assignments, prints and condition evaluations. The optimizer creates a separate AST. Target generators lower that AST to C11, Python 3 and WebAssembly Text (WAT); WABT assembles WAT into a real WASM binary.',
    code: 'Source → Tokens → AST → Validation\n  → Interpreter + Trace\n  → Optimized AST → C / Python / WAT\n  → WAT → WASM',
    note: 'C and Python are generated source, not executed in the browser. The Playground actually runs the WASM binary in a worker.',
  },
  {
    title: 'Constant folding',
    intro: 'Make code sparkle efficiently',
    body: 'Constant folding evaluates arithmetic expressions whose operands are compile-time constants. It works bottom-up using the same signed i32 rules as the interpreter. The original AST and spans are preserved; variable reads and control flow are not removed. The Optimization panel shows real before/after records.',
    code: 'factor = 2 + 2;\nprint factor;\n// Optimized expression: factor = 4;',
    note: 'Output: 4. The optimized target preserves the meaning of the original program.',
  },
  {
    title: 'Safety & diagnostics',
    intro: 'Daijin protects your orbit',
    body: 'Astra reports lexical, syntax, semantic, runtime and WebAssembly errors with diagnostic codes and source locations where available. The source limit is 100000 UTF-16 units and the syntax and AST depth limits are 128. Interpreter budgets allow up to 100000 steps and trace events, 10000 outputs and 1000000 cumulative snapshot units. Browser workers have a five-second timeout per execution request and can be stopped.',
    code: '// Expected semantic error: ASTRA-S001\nprint missing;\n\n// Separate safety demo: ASTRA-R001\nwhile (1 == 1) {}',
    note: 'Run these two examples separately using Lost Star and Endless Orbit. Failed builds do not produce successful artifacts or execute WASM.',
  },
  {
    title: 'Language reference',
    intro: 'The little rules behind the stars',
    body: 'Statements are assignments, print, if and while. Expressions are integer literals, variable reads, unary minus, arithmetic and parenthesized arithmetic. Comparisons are allowed only in conditions. Astra does not support strings, floats, arrays, division, functions, else, break or boolean variables.',
    code: 'statement = assignment | print | if | while\ncondition = expression (">" | "<" | "==") expression\nexpression = term { ("+" | "-") term }\nterm = unary { "*" unary }\nunary = "-" unary | primary\nprimary = INTEGER | IDENT | "(" expression ")"',
    note: 'The complete normative grammar and semantics are maintained in docs/LANGUAGE.md in the project repository.',
  },
] as const;

export function StarGuide({
  onBack,
  onTry,
}: {
  onBack: () => void;
  onTry?: (source: string) => void;
}) {
  const [chapter, setChapter] = useState(0);
  const current = CHAPTERS[chapter] ?? CHAPTERS[0];
  return (
    <div className="star-guide">
      <aside className="panel guide-nav">
        <p className="eyebrow">ASTRA DOCUMENTATION</p>
        <h2>Star Guide</h2>
        <nav aria-label="Guide chapters">
          {CHAPTERS.map((item, index) => (
            <button
              key={item.title}
              aria-pressed={index === chapter}
              onClick={() => {
                setChapter(index);
              }}
            >
              <span>{String(index + 1).padStart(2, '0')}</span> {item.title}
            </button>
          ))}
        </nav>
        <button onClick={onBack}>← Back to Playground</button>
      </aside>
      <article className="panel guide-article">
        <div className="guide-hero">
          <div>
            <p className="eyebrow">
              CHAPTER {String(chapter + 1).padStart(2, '0')} / {CHAPTERS.length}
            </p>
            <h1>{current.title}</h1>
            <p>{current.intro} ✦</p>
          </div>
          <img src={daijin} alt="Daijin, your cosmic study guide" />
        </div>
        <p>{current.body}</p>
        <h2>Explore the example</h2>
        <pre>{current.code}</pre>
        {onTry && chapter !== 5 && chapter !== 7 && chapter !== 8 && (
          <button
            className="primary"
            onClick={() => {
              onTry(current.code);
            }}
          >
            ✦ Try in Playground
          </button>
        )}
        <div className="guide-note">
          <strong>✦ Daijin's notes</strong>
          <p>{current.note}</p>
        </div>
        <div className="guide-pagination">
          <button
            disabled={chapter === 0}
            onClick={() => {
              setChapter(chapter - 1);
            }}
          >
            ← Previous chapter
          </button>
          <button
            className="primary"
            disabled={chapter === CHAPTERS.length - 1}
            onClick={() => {
              setChapter(chapter + 1);
            }}
          >
            Next chapter →
          </button>
        </div>
      </article>
    </div>
  );
}
