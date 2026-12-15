import { useEffect, useState } from 'react';
import logo from '../../assets/brand/astra-logo.png';
import welcome from '../../assets/mascot/individual/daijin-welcome.png';
import coding from '../../assets/mascot/individual/daijin-coding.png';
import confused from '../../assets/mascot/individual/daijin-confused.png';
import rocket from '../../assets/mascot/individual/daijin-rocket.png';
import success from '../../assets/mascot/individual/daijin-success.png';
import excited from '../../assets/mascot/individual/daijin-excited.png';
import { EXAMPLES, SAFETY_DEMOS, getSafetyDemo } from './examples';
import { ArtifactPanel } from './ArtifactPanel';
import { CodeEditor } from './CodeEditor';
import { StarGuide } from './StarGuide';
import { usePlayground } from './use-playground';
import { isRunShortcut } from './shortcuts';
import { readTheme, saveTheme } from './theme';

const REACTIONS = {
  idle: [welcome, 'Ready for a cosmic adventure?'],
  building: [coding, 'Reading your little constellation…'],
  ready: [excited, 'Your constellation is ready!'],
  wasm: [rocket, 'Preparing for liftoff!'],
  success: [success, 'WebAssembly execution complete!'],
  error: [confused, 'Oh no! A star is out of place.'],
  cancelled: [welcome, 'Orbit interrupted. Ready when you are.'],
} as const;

export function App() {
  const state = usePlayground();
  const [view, setView] = useState<'playground' | 'guide'>('playground');
  const [midnight, setMidnight] = useState(() => readTheme() === 'midnight');
  useEffect(() => {
    saveTheme(midnight ? 'midnight' : 'daydream');
  }, [midnight]);
  const { busy, run } = state;
  useEffect(() => {
    if (view !== 'playground') return;
    function handleKey(event: KeyboardEvent): void {
      if (!isRunShortcut(event)) return;
      event.preventDefault();
      if (!busy) void run(true);
    }
    window.addEventListener('keydown', handleKey, true);
    return () => {
      window.removeEventListener('keydown', handleKey, true);
    };
  }, [view, busy, run]);
  const demo = getSafetyDemo(EXAMPLES[state.example]?.file ?? '', state.source);
  const safetyPassed =
    state.status === 'error' &&
    demo !== undefined &&
    state.diagnostics.some((diagnostic) => diagnostic.code === demo.code);
  const [mascot, message] = safetyPassed
    ? [success, 'Your universe is safe!']
    : REACTIONS[state.status];
  return (
    <div className="app-shell" data-theme={midnight ? 'midnight' : 'daydream'}>
      <header className="brand-header">
        <a href="#main" className="brand">
          <img src={logo} alt="Astra" />
          <span>Where Code Sparkles ✦</span>
        </a>
        <nav aria-label="Main navigation">
          <button
            aria-pressed={view === 'playground'}
            onClick={() => {
              setView('playground');
            }}
          >
            Playground
          </button>
          <button
            onClick={() => {
              setView('playground');
              document.getElementById('constellations')?.scrollIntoView();
            }}
          >
            Constellations
          </button>
          <button
            aria-pressed={view === 'guide'}
            disabled={state.busy}
            onClick={() => {
              setView('guide');
            }}
          >
            Star Guide
          </button>
        </nav>
        <button
          className="theme-toggle"
          aria-label="Midnight Stardust dark theme"
          aria-pressed={midnight}
          onClick={() => {
            setMidnight((previous) => !previous);
          }}
        >
          {midnight ? '☀ Daydream' : '☾ Midnight'}
        </button>
        <span className="version">v0.1 · MiniLang</span>
      </header>
      <main id="main">
        {view === 'guide' ? (
          <StarGuide
            onTry={(source) => {
              state.selectExample(0);
              state.invalidate(source);
              setView('playground');
            }}
            onBack={() => {
              setView('playground');
            }}
          />
        ) : (
          <>
            <section className="hero">
              <div>
                <p className="eyebrow">✦ YOUR COSMIC CODING SPACE</p>
                <h1>Astra Language</h1>
                <p>Write a little code. Discover an entire universe.</p>
              </div>
              <span className="hero-sticker" aria-hidden="true">
                ✧
              </span>
            </section>
            <div className="workspace">
              <aside className="sidebar">
                <section className="panel" id="constellations">
                  <p className="eyebrow">01 / EXPLORE</p>
                  <h2>Constellations</h2>
                  <p className="muted">Choose a tiny program to explore.</p>
                  {EXAMPLES.map((item, index) => (
                    <button
                      className="example"
                      key={item.file}
                      aria-pressed={state.example === index}
                      disabled={state.busy}
                      onClick={() => {
                        state.selectExample(index);
                        setView('playground');
                      }}
                    >
                      <strong>{item.name}</strong>
                      {SAFETY_DEMOS[item.file] && <span className="safety-tag">Safety Demo</span>}
                      <small>{item.description}</small>
                    </button>
                  ))}
                </section>
              </aside>
              <div className="editor-stack">
                <section className="panel editor-panel">
                  <div className="panel-heading">
                    <div>
                      <p className="eyebrow">02 / CREATE</p>
                      <h2>Source Editor</h2>
                    </div>
                    <span className="file-tag">{EXAMPLES[state.example]?.file}</span>
                  </div>
                  {demo && (
                    <p className="safety-hint">
                      <strong>Safety Demo · Expected diagnostic</strong>
                      <br />
                      {demo.explanation}
                    </p>
                  )}
                  <CodeEditor
                    source={state.source}
                    diagnostics={state.diagnostics}
                    onChange={state.invalidate}
                  />
                  <div className="editor-footer">
                    <span>{state.source.split('\n').length} lines · Astra v0.1</span>
                    <span>Ctrl / ⌘ + Enter · Run All · UTF-8</span>
                  </div>
                  <div className="execution-options" aria-label="Execution modes">
                    <button
                      className="primary execution-mode"
                      disabled={state.busy}
                      onClick={() => void state.run(true)}
                    >
                      <strong>✦ Run All</strong>
                      <small>Build, interpret, execute WASM and compare outputs.</small>
                    </button>
                    <button
                      className="execution-mode"
                      disabled={state.busy}
                      onClick={() => void state.run()}
                    >
                      <strong>▶ Run Astra</strong>
                      <small>Interpret source and generate compiler artifacts.</small>
                    </button>
                    <button
                      className="wasm-button execution-mode"
                      disabled={state.busy || !state.artifacts}
                      onClick={() => void state.runBinary()}
                    >
                      <strong>Run WASM ↗</strong>
                      <small>Execute the compiled binary from the current build.</small>
                    </button>
                  </div>
                  <div className="controls editor-actions">
                    <button
                      disabled={state.busy}
                      onClick={() => {
                        state.selectExample(state.example);
                      }}
                    >
                      Reset
                    </button>
                    <button disabled={!state.busy} onClick={state.stop}>
                      Stop ■
                    </button>
                    {!state.artifacts && (
                      <small>Run Astra first to unlock standalone WASM execution.</small>
                    )}
                  </div>
                </section>
                <section className="console" aria-label="Cosmic Console">
                  <div className="panel-heading">
                    <h2>✦ Cosmic Console</h2>
                    <span role="status">{safetyPassed ? 'Safety check passed' : state.status}</span>
                  </div>
                  <div className="console-grid">
                    <div>
                      <h3>Interpreter output</h3>
                      <pre>
                        {state.artifacts
                          ? state.artifacts.execution.output.join('\n') || '(no output)'
                          : state.status === 'error'
                            ? 'Execution stopped. See diagnostic below.'
                            : 'Run Astra to begin.'}
                      </pre>
                    </div>
                    <div>
                      <h3>WebAssembly output</h3>
                      <pre>
                        {state.wasmOutput
                          ? state.wasmOutput.join('\n') || '(no output)'
                          : state.status === 'error' && !state.artifacts
                            ? 'Not executed: build stopped.'
                            : 'Run WASM after building.'}
                      </pre>
                    </div>
                  </div>
                  {state.wasmOutput !== undefined && (
                    <p className="equivalence">
                      {state.equivalent ? '✓ Outputs match exactly' : '⚠ Output mismatch'}
                    </p>
                  )}
                  {safetyPassed && (
                    <p role="status" className="safety-result">
                      ✦ {demo.success}
                    </p>
                  )}
                  {state.diagnostics.length > 0 && (
                    <div role="alert" className="diagnostics">
                      {state.diagnostics.map((diagnostic, index) => (
                        <p key={index}>
                          <strong>{diagnostic.code}</strong>
                          {diagnostic.span && (
                            <button
                              onClick={() => {
                                setView('playground');
                                requestAnimationFrame(() => {
                                  const editor =
                                    document.querySelector<HTMLTextAreaElement>('#source');
                                  editor?.focus();
                                  editor?.setSelectionRange(
                                    diagnostic.span?.start ?? 0,
                                    diagnostic.span?.end ?? 0,
                                  );
                                });
                              }}
                            >
                              Line {diagnostic.span.line}, column {diagnostic.span.column}
                            </button>
                          )}{' '}
                          — {diagnostic.message}
                        </p>
                      ))}
                    </div>
                  )}
                </section>
                <ArtifactPanel artifacts={state.artifacts} />
              </div>
              <aside className="right-sidebar">
                <section className="panel mascot">
                  <img src={mascot} alt="Daijin, astronaut cat" />
                  <h2>Daijin</h2>
                  <p className="eyebrow">CHIEF SPARKLE OFFICER</p>
                  <p role="status">{message}</p>
                </section>
                <section className="panel analysis">
                  <p className="eyebrow">03 / DISCOVER</p>
                  <h2>Cosmic Pipeline</h2>
                  {[
                    'Lexer',
                    'Parser & AST',
                    'Semantic validation',
                    'Interpreter',
                    'Constant folding',
                    'C / Python / WAT',
                    'WASM assembly',
                  ].map((stage) => (
                    <div className="stage" key={stage}>
                      <span aria-hidden="true">{state.artifacts ? '✓' : '○'}</span>
                      {stage}
                    </div>
                  ))}
                  <div className="metrics">
                    <div>
                      <strong>{state.artifacts?.tokens.length ?? '—'}</strong>
                      <small>Tokens</small>
                    </div>
                    <div>
                      <strong>{state.artifacts?.execution.trace.length ?? '—'}</strong>
                      <small>Trace steps</small>
                    </div>
                    <div>
                      <strong>{state.artifacts?.optimization.length ?? '—'}</strong>
                      <small>Folds</small>
                    </div>
                    <div>
                      <strong>{state.artifacts?.wasm.length ?? '—'}</strong>
                      <small>WASM bytes</small>
                    </div>
                  </div>
                </section>
              </aside>
            </div>
          </>
        )}
        <footer>Powered by logic. Supervised by Daijin. ✦</footer>
      </main>
    </div>
  );
}
