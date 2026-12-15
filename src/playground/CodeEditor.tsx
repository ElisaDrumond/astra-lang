import { useState } from 'react';
import type { Diagnostic } from '../core/diagnostic';

type Props = {
  source: string;
  diagnostics: readonly Diagnostic[];
  onChange: (source: string) => void;
};

export function CodeEditor({ source, diagnostics, onChange }: Props) {
  const [scrollTop, setScrollTop] = useState(0);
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
        <textarea
          id="source"
          spellCheck={false}
          wrap="off"
          value={source}
          onScroll={(event) => {
            setScrollTop(event.currentTarget.scrollTop);
          }}
          onChange={(event) => {
            setScrollTop(event.currentTarget.scrollTop);
            onChange(event.currentTarget.value);
          }}
        />
      </div>
    </>
  );
}
