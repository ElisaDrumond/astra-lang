import canonical from '../../examples/main.astra?raw';

export const EXAMPLES = [
  { name: 'First constellation', file: 'main.astra', description: 'Variables, folding and a cosmic countdown.', source: canonical },
  { name: 'Countdown', file: 'countdown.astra', description: 'Watch a loop count down to zero.', source: 'x = 5;\nwhile (x > 0) {\n  print x;\n  x = x - 1;\n}\nprint 0;\n' },
  { name: 'Arithmetic', file: 'arithmetic.astra', description: 'Explore precedence and constant folding.', source: 'print 2 + 3 * 4;\nprint (2 + 3) * 4;\nprint -2 * 3;\n' },
  { name: 'Conditions', file: 'conditions.astra', description: 'Compare values and branch.', source: 'stars = 7;\nif (stars > 3) {\n  print stars;\n}\nif (stars == 0) {\n  print 0;\n}\n' },
  { name: 'Lost star', file: 'invalid.astra', description: 'Discover a semantic diagnostic.', source: 'print missing;\n' },
  { name: 'Endless orbit', file: 'orbit.astra', description: 'Explore bounded execution.', source: 'while (1 == 1) {}\n' },
] as const;
