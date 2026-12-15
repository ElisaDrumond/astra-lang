import type { Compare, Expression, Program, Statement } from '../../ast/nodes';
import { createTargetNames, targetName } from '../target-names';

const RUNTIME = `#include <stdint.h>
#include <inttypes.h>
#include <stdio.h>

static inline uint32_t astra_add(uint32_t left, uint32_t right) {
  return (uint32_t)((uint64_t)left + (uint64_t)right);
}

static inline uint32_t astra_subtract(uint32_t left, uint32_t right) {
  return (uint32_t)((uint64_t)left + UINT64_C(4294967296) - (uint64_t)right);
}

static inline uint32_t astra_multiply(uint32_t left, uint32_t right) {
  return (uint32_t)((uint64_t)left * (uint64_t)right);
}

static inline uint32_t astra_negate(uint32_t value) {
  return (uint32_t)(UINT64_C(4294967296) - (uint64_t)value);
}

static inline int64_t astra_signed(uint32_t value) {
  const int64_t wide = (int64_t)value;
  return wide >= INT64_C(2147483648) ? wide - INT64_C(4294967296) : wide;
}
`;

export function generateC(program: Program): string {
  const names = createTargetNames(program);

  function expression(node: Expression): string {
    switch (node.kind) {
      case 'Integer':
        return `UINT32_C(${String(node.value >>> 0)})`;
      case 'Variable':
        return targetName(names, node.name);
      case 'Unary':
        return `astra_negate(${expression(node.operand)})`;
      case 'Binary': {
        const left = expression(node.left);
        const right = expression(node.right);
        const helper =
          node.operator === '+'
            ? 'astra_add'
            : node.operator === '-'
              ? 'astra_subtract'
              : 'astra_multiply';
        return `${helper}(${left}, ${right})`;
      }
    }
  }

  function comparison(node: Compare): string {
    return `(astra_signed(${expression(node.left)}) ${node.operator} astra_signed(${expression(node.right)}))`;
  }

  function statements(nodes: readonly Statement[], depth: number): string[] {
    const indent = '  '.repeat(depth);
    return nodes.flatMap((node): string[] => {
      switch (node.kind) {
        case 'Assign':
          return [`${indent}${targetName(names, node.name)} = ${expression(node.value)};`];
        case 'Print':
          return [`${indent}printf("%" PRId64 "\\n", astra_signed(${expression(node.value)}));`];
        case 'If':
        case 'While':
          return [
            `${indent}${node.kind === 'If' ? 'if' : 'while'} (${comparison(node.condition)}) {`,
            ...statements(node.body, depth + 1),
            `${indent}}`,
          ];
      }
    });
  }

  const declarations = [...names.values()].map((name) => `  uint32_t ${name} = UINT32_C(0);`);
  const unusedGuards = [...names.values()].map((name) => `  (void)${name};`);
  return [
    RUNTIME,
    'int main(void) {',
    ...declarations,
    ...statements(program.statements, 1),
    ...unusedGuards,
    '  return 0;',
    '}',
    '',
  ].join('\n');
}
