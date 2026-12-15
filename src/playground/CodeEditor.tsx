import { useMemo, useState } from 'react';
import type { Diagnostic } from '../core/diagnostic';
import { highlightSource } from './highlight';

type Props = {
  source: string;
  diagnostics: readonly Diagnostic[];
  onChange: (source: string) => void;
  onRun?: () => void;
};

export function CodeEditor({ source, diagnostics, onChange, onRun }: Props) {
  const [scrollTop, setScrollTop] = useState(0);
  const [scrollLeft, setScrollLeft] = useState(0);
  const highlighted = useMemo(() => highlightSource(source), [source]);
  const lineCount = source.split('\n').length;
  const errorLines = new Set(diagnostics.map((diagnostic) => diagnostic.span?.line));
  // Render only a bounded window of line numbers, even for very large inputs.
  const lineHeight = 14 * 1.7;
  const first = Math.min(lineCount - 1, Math.max(0, Math.floor(scrollTop / lineHeight) - 1));
  const count = Math.min(lineCount - first, 250);

  return (
    <>
      <label htmlFor="source" className="sr-only">
        Astra source code
      </label>
      <div className="code-editor">
        <div className="line-gutter" aria-hidden="true">
          <div
            className="line-gutter-content"
            style={{ transform: `translateY(${String(first * lineHeight - scrollTop)}px)` }}
          >
            {Array.from({ length: count }, (_, index) => {
              const line = first + index + 1;
              return (
                <div
                  key={line}
                  className={errorLines.has(line) ? 'line-number has-diagnostic' : 'line-number'}
                >
                  {line}
                </div>
              );
            })}
          </div>
        </div>
        <div className="editor-text-layer">
          <pre className="syntax-preview" aria-hidden="true">
            <span
              className="syntax-content"
              style={{
                transform: `translate(${String(-scrollLeft)}px, ${String(-scrollTop)}px)`,
              }}
            >
              {highlighted.map((part, index) => (
                <span key={index} className={`syntax-${part.kind}`}>
                  {part.text}
                </span>
              ))}
              {'\n'}
            </span>
          </pre>
        <textarea
          id="source"
          spellCheck={false}
          wrap="off"
          value={source}
          onScroll={(event) => {
            setScrollTop(event.currentTarget.scrollTop);
            setScrollLeft(event.currentTarget.scrollLeft);
          }}
          onKeyDown={(event) => {
            if ((event.ctrlKey || event.metaKey) && event.key === 'Enter' && onRun) {
              event.preventDefault();
              onRun();
            }
          }}
          onChange={(event) => {
            setScrollTop(event.currentTarget.scrollTop);
            onChange(event.currentTarget.value);
          }}
        />
        </div>
      </div>
    </>
  );
}
