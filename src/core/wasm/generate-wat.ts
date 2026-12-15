import type { Compare, Expression, Program, Statement } from '../ast/nodes';
import { createTargetNames, targetName } from '../transpilers/target-names';

// Bound presentation-only indentation so deeply nested modules remain compact.
const MAX_INDENT_DEPTH = 12;
const MAX_INLINE_DEPTH = 18;
const BINARY_INSTRUCTIONS = { '+': 'i32.add', '-': 'i32.sub', '*': 'i32.mul' } as const;
const COMPARE_INSTRUCTIONS = { '>': 'i32.gt_s', '<': 'i32.lt_s', '==': 'i32.eq' } as const;

function needsHelpers(nodes: readonly Statement[], depth = 2): boolean {
  return nodes.some((node) => {
    if (node.kind !== 'If' && node.kind !== 'While') return false;
    const bodyDepth = depth + (node.kind === 'While' ? 2 : 1);
    return bodyDepth >= MAX_INLINE_DEPTH || needsHelpers(node.body, bodyDepth);
  });
}

/** Lower a validated Astra program directly to a standalone WAT module. */
export function generateWat(program: Program): string {
  const names = createTargetNames(program);
  const lines: string[] = [];
  const helpers: (readonly Statement[])[] = [];
  const shared = needsHelpers(program.statements);
  const storage = shared ? 'global' : 'local';
  let nextLoop = 0;

  function emit(depth: number, instruction: string): void {
    lines.push(`${'  '.repeat(Math.min(depth, MAX_INDENT_DEPTH))}${instruction}`);
  }

  function expression(node: Expression, depth: number): void {
    switch (node.kind) {
      case 'Integer':
        emit(depth, `i32.const ${String(node.value)}`);
        break;
      case 'Variable':
        emit(depth, `${storage}.get $${targetName(names, node.name)}`);
        break;
      case 'Unary':
        emit(depth, 'i32.const 0');
        expression(node.operand, depth);
        emit(depth, 'i32.sub');
        break;
      case 'Binary':
        expression(node.left, depth);
        expression(node.right, depth);
        emit(depth, BINARY_INSTRUCTIONS[node.operator]);
        break;
    }
  }

  function condition(node: Compare, depth: number): void {
    expression(node.left, depth);
    expression(node.right, depth);
    emit(depth, COMPARE_INSTRUCTIONS[node.operator]);
  }

  function body(nodes: readonly Statement[], depth: number): void {
    if (depth >= MAX_INLINE_DEPTH && nodes.length > 0) {
      const id = helpers.length;
      helpers.push(nodes);
      emit(depth, `call $body${String(id)}`);
    } else {
      statements(nodes, depth);
    }
  }

  function statements(nodes: readonly Statement[], depth: number): void {
    for (const node of nodes) {
      switch (node.kind) {
        case 'Assign':
          expression(node.value, depth);
          emit(depth, `${storage}.set $${targetName(names, node.name)}`);
          break;
        case 'Print':
          expression(node.value, depth);
          emit(depth, 'call $print');
          break;
        case 'If':
          condition(node.condition, depth);
          emit(depth, 'if');
          body(node.body, depth + 1);
          emit(depth, 'end');
          break;
        case 'While': {
          const id = String(nextLoop++);
          emit(depth, `block $exit${id}`);
          emit(depth + 1, `loop $loop${id}`);
          condition(node.condition, depth + 2);
          emit(depth + 2, 'i32.eqz');
          emit(depth + 2, `br_if $exit${id}`);
          body(node.body, depth + 2);
          emit(depth + 2, `br $loop${id}`);
          emit(depth + 1, 'end');
          emit(depth, 'end');
          break;
        }
      }
    }
  }

  emit(0, '(module');
  emit(1, '(import "env" "print" (func $print (param i32)))');
  if (shared) {
    for (const name of names.values()) emit(1, `(global $${name} (mut i32) (i32.const 0))`);
  }
  emit(1, '(func (export "run")');
  for (const name of names.values()) {
    if (shared) {
      emit(2, 'i32.const 0');
      emit(2, `global.set $${name}`);
    } else {
      emit(2, `(local $${name} i32)`);
    }
  }
  statements(program.statements, 2);
  emit(1, ')');
  // Each outlined body shares private module storage and returns to its caller.
  // The queue may grow as deeper bodies are emitted.
  for (const [index, nodes] of helpers.entries()) {
    emit(1, `(func $body${String(index)}`);
    statements(nodes, 2);
    emit(1, ')');
  }
  emit(0, ')');
  return lines.join('\n') + '\n';
}
