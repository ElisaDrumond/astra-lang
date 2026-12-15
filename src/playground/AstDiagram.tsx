import { useMemo, useState } from 'react';
import type { Program } from '../core/ast/nodes';
import { astLabel, layoutAst } from './ast-layout';

export function AstDiagram({ program }: { program: Program }) {
  const graph = useMemo(() => layoutAst(program), [program]);
  const [zoom, setZoom] = useState(0.8);
  return (
    <div className="ast-diagram">
      <div className="ast-toolbar">
        <span>{graph.nodes.length} visible nodes · scroll to explore</span>
        <div className="controls">
          <button disabled={zoom <= 0.4} onClick={() => { setZoom(Math.max(0.4, zoom - 0.2)); }}>−</button>
          <button onClick={() => { setZoom(0.8); }}>{Math.round(zoom * 100)}%</button>
          <button disabled={zoom >= 1.6} onClick={() => { setZoom(Math.min(1.6, zoom + 0.2)); }}>+</button>
        </div>
      </div>
      <div className="ast-scroll" tabIndex={0} aria-label="Scrollable abstract syntax tree">
        <svg role="img" aria-label="Abstract syntax tree diagram" width={graph.width * zoom} height={graph.height * zoom} viewBox={`0 0 ${String(graph.width)} ${String(graph.height)}`}>
          {graph.nodes.map((item) => {
            const parent = item.parent === undefined ? undefined : graph.nodes[item.parent];
            if (!parent) return null;
            return <path key={item.id} className="ast-edge" d={`M ${String(parent.x)} ${String(parent.y + 26)} V ${String(parent.y + 49)} H ${String(item.x)} V ${String(item.y - 26)}`} />;
          })}
          {graph.nodes.map(({ node, id, x, y }) => {
            const label = astLabel(node);
            return (
              <g key={id} className={`ast-node ast-${node.kind.toLowerCase()}`} transform={`translate(${String(x)}, ${String(y)})`}>
                <title>{node.kind} {label} · line {node.span.line}, column {node.span.column}</title>
                <rect x={-71} y={-26} width={142} height={52} rx={12} />
                <text y={label ? -3 : 5} textAnchor="middle">{node.kind}</text>
                {label && <text className="ast-value" y={15} textAnchor="middle">{label.length > 17 ? label.slice(0, 16) + '…' : label}</text>}
              </g>
            );
          })}
        </svg>
      </div>
      {graph.truncated && <p>Large tree: diagram preview limited to 180 nodes and 18 levels. Open Node details or download the full AST.</p>}
    </div>
  );
}
