import { describe, expect, it } from 'vitest';
import { buildToolchain } from '../src/core/toolchain';
import { astLabel, layoutAst } from '../src/playground/ast-layout';

describe('AST constellation map', () => {
  it('represents real original and folded trees', async () => {
    const result = await buildToolchain('x=2+2;print x;');
    if (!result.ok) throw new Error('Fixture failed.');
    const original = layoutAst(result.value.ast);
    const optimized = layoutAst(result.value.optimizedAst);
    expect(original.nodes.map(({ node }) => node.kind)).toEqual([
      'Program',
      'Assign',
      'Binary',
      'Integer',
      'Integer',
      'Print',
      'Variable',
    ]);
    expect(optimized.nodes.map(({ node }) => node.kind)).toEqual([
      'Program',
      'Assign',
      'Integer',
      'Print',
      'Variable',
    ]);
    expect(optimized.nodes.map(({ node }) => astLabel(node))).toContain('4');
    expect(original.nodes[2]?.parent).toBe(1);
    expect(original.truncated).toBe(false);
  });

  it('bounds the visual preview without changing the source tree', async () => {
    const result = await buildToolchain('print 1;print 2;');
    if (!result.ok) throw new Error('Fixture failed.');
    const graph = layoutAst(result.value.ast, 2);
    expect(graph.nodes).toHaveLength(2);
    expect(graph.truncated).toBe(true);
    expect(result.value.ast.statements).toHaveLength(2);
  });
});
