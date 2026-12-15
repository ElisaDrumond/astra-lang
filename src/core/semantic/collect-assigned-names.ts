import type { Program, Statement } from '../ast/nodes';

/** All unique assignment targets in first-encounter source order, including control bodies. */
export function collectAssignedNames(program: Program): readonly string[] {
  const names = new Set<string>();

  function visit(statements: readonly Statement[]): void {
    for (const statement of statements) {
      switch (statement.kind) {
        case 'Assign':
          names.add(statement.name);
          break;
        case 'If':
        case 'While':
          visit(statement.body);
          break;
        case 'Print':
          break;
      }
    }
  }

  visit(program.statements);
  return [...names];
}
