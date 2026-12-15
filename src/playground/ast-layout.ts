import type { AstNode } from '../core/ast/nodes';

export function astChildren(node: AstNode): readonly AstNode[] {
  switch (node.kind) {
    case 'Program':
      return node.statements;
    case 'Assign':
    case 'Print':
      return [node.value];
    case 'If':
    case 'While':
      return [node.condition, ...node.body];
    case 'Binary':
    case 'Compare':
      return [node.left, node.right];
    case 'Unary':
      return [node.operand];
    case 'Integer':
    case 'Variable':
      return [];
  }
}

export function astLabel(node: AstNode): string {
  switch (node.kind) {
    case 'Assign':
    case 'Variable':
      return node.name;
    case 'Integer':
      return String(node.value);
    case 'Binary':
    case 'Unary':
    case 'Compare':
      return node.operator;
    default:
      return '';
  }
}

export type DiagramNode = {
  readonly node: AstNode;
  readonly id: number;
  readonly parent: number | undefined;
  readonly x: number;
  readonly y: number;
};

export function layoutAst(root: AstNode, maxNodes = 180, maxDepth = 18) {
  const nodes: DiagramNode[] = [];
  let leaves = 0;
  let truncated = false;
  function visit(node: AstNode, depth: number, parent?: number): number {
    const id = nodes.length;
    const y = 50 + depth * 98;
    nodes.push({ node, id, parent, x: 0, y });
    const children = astChildren(node);
    const positions: number[] = [];
    for (const child of children) {
      if (nodes.length >= maxNodes || depth >= maxDepth) {
        truncated = true;
        break;
      }
      positions.push(visit(child, depth + 1, id));
    }
    const x = positions.length
      ? ((positions[0] ?? 0) + (positions.at(-1) ?? 0)) / 2
      : 86 + leaves++ * 164;
    nodes[id] = { node, id, parent, x, y };
    return x;
  }
  visit(root, 0);
  return {
    nodes,
    width: Math.max(320, leaves * 164 + 8),
    height: Math.max(...nodes.map((item) => item.y)) + 56,
    truncated,
  };
}

/** Fit the entire displayed graph within the available viewport. */
export function fitAstZoom(
  width: number,
  height: number,
  viewportWidth: number,
  viewportHeight: number,
): number {
  if (width <= 0 || height <= 0 || viewportWidth <= 0 || viewportHeight <= 0) return 0.8;
  return Math.min(1.6, viewportWidth / width, viewportHeight / height);
}
