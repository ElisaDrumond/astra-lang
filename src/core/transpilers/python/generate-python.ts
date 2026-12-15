import type { Compare, Expression, Program, Statement } from '../../ast/nodes';
import { createTargetNames, targetName } from '../target-names';

// Keep each Python function below its static block/indentation limits.
const MAX_INLINE_DEPTH = 12;

export function generatePython(program: Program): string {
  const names = createTargetNames(program);
  const helpers: string[][] = [];

  function expression(node: Expression): string {
    switch (node.kind) {
      case 'Integer':
        return `(${String(node.value)})`;
      case 'Variable':
        return targetName(names, node.name);
      case 'Unary':
        return `astra_i32(-${expression(node.operand)})`;
      case 'Binary': {
        const left = expression(node.left);
        const right = expression(node.right);
        return `astra_i32(${left} ${node.operator} ${right})`;
      }
    }
  }

  function comparison(node: Compare): string {
    return `(${expression(node.left)} ${node.operator} ${expression(node.right)})`;
  }

  function statements(nodes: readonly Statement[], depth: number): string[] {
    const indent = '    '.repeat(depth);
    if (nodes.length === 0) return [`${indent}pass`];
    return nodes.flatMap((node): string[] => {
      switch (node.kind) {
        case 'Assign':
          return [`${indent}${targetName(names, node.name)} = ${expression(node.value)}`];
        case 'Print':
          return [`${indent}print(${expression(node.value)})`];
        case 'If':
        case 'While': {
          let body: string[];
          if (node.body.length > 0 && depth + 1 >= MAX_INLINE_DEPTH) {
            const index = helpers.length;
            const name = `astra_body${String(index)}`;
            helpers.push([]);
            const nested = statements(node.body, 2);
            helpers[index] = [
              `    def ${name}():`,
              ...(names.size > 0 ? [`        nonlocal ${[...names.values()].join(', ')}`] : []),
              ...nested,
              '',
            ];
            body = [`${indent}    ${name}()`];
          } else {
            body = statements(node.body, depth + 1);
          }
          return [
            `${indent}${node.kind === 'If' ? 'if' : 'while'} ${comparison(node.condition)}:`,
            ...body,
          ];
        }
      }
    });
  }

  const body = statements(program.statements, 1);
  const slots = helpers.length > 0 ? [...names.values()].map((name) => `    ${name} = 0`) : [];
  return [
    'def astra_i32(value):',
    '    return ((value + 2147483648) % 4294967296) - 2147483648',
    '',
    '',
    'def main():',
    ...slots,
    ...helpers.flat(),
    ...body,
    '',
    '',
    "if __name__ == '__main__':",
    '    main()',
    '',
  ].join('\n');
}
