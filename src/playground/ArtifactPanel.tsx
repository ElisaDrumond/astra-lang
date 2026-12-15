import { useState } from 'react';
import type { ToolchainArtifacts } from '../core/toolchain';
import { archiveArtifacts } from './artifact-archive';
import { AstDiagram } from './AstDiagram';

const TABS = [
  'Tokens',
  'AST',
  'Optimized AST',
  'Trace',
  'Optimization',
  'C',
  'Python',
  'WAT',
  'WASM',
] as const;
type Tab = (typeof TABS)[number];

function Tree({ value, name }: { value: unknown; name: string }) {
  if (value === null || typeof value !== 'object') {
    return (
      <div className="tree-leaf">
        {name}: {JSON.stringify(value)}
      </div>
    );
  }
  const record = value as Record<string, unknown>;
  return (
    <details open={name === 'Program'}>
      <summary>
        {name} {typeof record.kind === 'string' ? '· ' + record.kind : ''}
      </summary>
      <div className="tree-children">
        {Object.entries(record).map(([key, child]) => (
          <Tree key={key} name={key} value={child} />
        ))}
      </div>
    </details>
  );
}

function artifactText(tab: Tab, data: ToolchainArtifacts): string {
  switch (tab) {
    case 'Tokens':
      return JSON.stringify(data.tokens, null, 2);
    case 'AST':
      return JSON.stringify(data.ast, null, 2);
    case 'Optimized AST':
      return JSON.stringify(data.optimizedAst, null, 2);
    case 'Trace':
      return JSON.stringify(data.execution.trace, null, 2);
    case 'Optimization':
      return JSON.stringify(data.optimization, null, 2);
    case 'C':
      return data.c;
    case 'Python':
      return data.python;
    case 'WAT':
      return data.wat;
    case 'WASM':
      return Array.from(data.wasm, (byte) => byte.toString(16).padStart(2, '0')).join(' ');
  }
}

const FILENAMES: Record<Tab, string> = {
  Tokens: 'tokens.json',
  AST: 'ast.json',
  'Optimized AST': 'optimized-ast.json',
  Trace: 'trace.json',
  Optimization: 'optimization.json',
  C: 'program.c',
  Python: 'program.py',
  WAT: 'program.wat',
  WASM: 'program.wasm',
};

export function ArtifactPanel({ artifacts }: { artifacts: ToolchainArtifacts | undefined }) {
  const [tab, setTab] = useState<Tab>('AST');
  const [notice, setNotice] = useState('');
  const [astView, setAstView] = useState<'diagram' | 'details'>('diagram');
  const text = artifacts ? artifactText(tab, artifacts) : '';
  function download(): void {
    if (!artifacts) return;
    const blob =
      tab === 'WASM'
        ? new Blob([Uint8Array.from(artifacts.wasm)], { type: 'application/wasm' })
        : new Blob([text + '\n'], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = FILENAMES[tab];
    anchor.click();
    setTimeout(() => {
      URL.revokeObjectURL(url);
    }, 1000);
  }
  function downloadAll(): void {
    if (!artifacts) return;
    try {
      const zip = archiveArtifacts(artifacts);
      const url = URL.createObjectURL(
        new Blob([Uint8Array.from(zip)], { type: 'application/zip' }),
      );
      const anchor = document.createElement('a');
      anchor.href = url;
      anchor.download = 'astra-artifacts.zip';
      anchor.click();
      setTimeout(() => {
        URL.revokeObjectURL(url);
      }, 1000);
      setNotice('Archive prepared: 10 artifacts.');
    } catch {
      setNotice('Unable to prepare the archive. Try downloading individual artifacts.');
    }
  }

  async function copy(): Promise<void> {
    try {
      await navigator.clipboard.writeText(text);
      setNotice('Copied!');
    } catch {
      setNotice('Clipboard unavailable. Use Download instead.');
    }
  }
  return (
    <section className="panel artifacts">
      <div className="panel-heading">
        <div>
          <p className="eyebrow">04 / EXPLORE THE INSIDE</p>
          <h2>Syntax Universe & Star Trail</h2>
        </div>
        <div className="controls">
          <button disabled={!artifacts || tab === 'WASM'} onClick={() => void copy()}>
            Copy
          </button>
          <button disabled={!artifacts} onClick={download}>
            Download
          </button>
          <button className="primary" disabled={!artifacts} onClick={downloadAll}>
            Download All · ZIP
          </button>
        </div>
      </div>
      <div className="tabs" aria-label="Artifact views">
        {TABS.map((item) => (
          <button
            key={item}
            aria-pressed={tab === item}
            onClick={() => {
              setTab(item);
              setNotice('');
            }}
          >
            {item}
          </button>
        ))}
      </div>
      {notice && artifacts && <p role="status">{notice}</p>}
      {!artifacts ? (
        <p className="empty">
          Your real compiler artifacts will appear here after a successful run.
        </p>
      ) : (
        <div className="artifact-content">
          {tab === 'AST' || tab === 'Optimized AST' ? (
            <>
              <div className="controls ast-view-controls">
                <button
                  aria-pressed={astView === 'diagram'}
                  onClick={() => {
                    setAstView('diagram');
                  }}
                >
                  Constellation map
                </button>
                <button
                  aria-pressed={astView === 'details'}
                  onClick={() => {
                    setAstView('details');
                  }}
                >
                  Node details
                </button>
              </div>
              {astView === 'diagram' ? (
                <AstDiagram program={tab === 'AST' ? artifacts.ast : artifacts.optimizedAst} />
              ) : (
                <Tree
                  name="Program"
                  value={tab === 'AST' ? artifacts.ast : artifacts.optimizedAst}
                />
              )}
            </>
          ) : tab === 'Trace' ? (
            <table>
              <thead>
                <tr>
                  <th>Step</th>
                  <th>Operation</th>
                  <th>Result</th>
                  <th>Variables</th>
                </tr>
              </thead>
              <tbody>
                {artifacts.execution.trace.slice(0, 500).map((event) => (
                  <tr key={event.step}>
                    <td>{event.step}</td>
                    <td>{event.kind}</td>
                    <td>
                      {event.name
                        ? event.name + ' = ' + String(event.value)
                        : String(event.output ?? event.condition ?? '')}
                    </td>
                    <td>
                      <code>{JSON.stringify(event.variables)}</code>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : tab === 'Optimization' ? (
            <>
              <h3>Stardust · {artifacts.optimization.length} constant folds</h3>
              {artifacts.optimization.length === 0 ? (
                <p>No constant expressions to fold.</p>
              ) : (
                artifacts.optimization.slice(0, 200).map((record, index) => (
                  <div className="fold" key={index}>
                    <strong>{record.rule}</strong>
                    <div className="fold-grid">
                      <div>
                        <h4>Before</h4>
                        <pre>{JSON.stringify(record.before, null, 2)}</pre>
                      </div>
                      <div>
                        <h4>After</h4>
                        <pre>{JSON.stringify(record.after, null, 2)}</pre>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </>
          ) : (
            <pre>{text.slice(0, 200000)}</pre>
          )}
          {((tab === 'Trace' && artifacts.execution.trace.length > 500) ||
            (tab === 'Optimization' && artifacts.optimization.length > 200) ||
            text.length > 200000) && (
            <p>Large artifact: preview limited. Download the complete artifact.</p>
          )}
        </div>
      )}
    </section>
  );
}
