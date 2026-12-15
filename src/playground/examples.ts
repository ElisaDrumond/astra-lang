import canonical from '../../examples/main.astra?raw';

export const EXAMPLES = [
  {
    name: 'First constellation',
    file: 'main.astra',
    description: 'Variables, folding and a cosmic countdown.',
    source: canonical,
  },
  {
    name: 'Countdown',
    file: 'countdown.astra',
    description: 'Watch a loop count down to zero.',
    source: 'x = 5;\nwhile (x > 0) {\n  print x;\n  x = x - 1;\n}\nprint 0;\n',
  },
  {
    name: 'Arithmetic',
    file: 'arithmetic.astra',
    description: 'Explore precedence and constant folding.',
    source: 'print 2 + 3 * 4;\nprint (2 + 3) * 4;\nprint -2 * 3;\n',
  },
  {
    name: 'Conditions',
    file: 'conditions.astra',
    description: 'Compare values and branch.',
    source: 'stars = 7;\nif (stars > 3) {\n  print stars;\n}\nif (stars == 0) {\n  print 0;\n}\n',
  },
  {
    name: 'Lost star',
    file: 'invalid.astra',
    description: 'Intentional error: read an unassigned variable.',
    source: 'print missing;\n',
  },
  {
    name: 'Endless orbit',
    file: 'orbit.astra',
    description: 'Intentional infinite loop: test execution limits.',
    source: 'while (1 == 1) {}\n',
  },
] as const;

export const SAFETY_DEMOS: Readonly<
  Record<string, { code: string; explanation: string; success: string }>
> = {
  'invalid.astra': {
    code: 'ASTRA-S001',
    explanation:
      'This example intentionally reads an unassigned variable. Run it to see semantic validation in action.',
    success: 'Safety check passed! Astra rejected an unassigned variable before execution.',
  },
  'orbit.astra': {
    code: 'ASTRA-R001',
    explanation:
      'This example intentionally runs forever. Run it to see Astra stop execution at its resource limit.',
    success:
      'Safety check passed! Astra safely stopped an infinite loop to protect your playground.',
  },
};

export function getSafetyDemo(file: string, source: string) {
  const example = EXAMPLES.find((item) => item.file === file);
  return example?.source === source ? SAFETY_DEMOS[file] : undefined;
}
