import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { CodeEditor } from '../src/playground/CodeEditor';

describe('Numbered source editor', () => {
  it('numbers source lines including the trailing empty line', () => {
    const markup = renderToStaticMarkup(
      <CodeEditor source={'x=1;\nprint x;\n'} diagnostics={[]} onChange={() => undefined} />,
    );
    expect(markup).toContain('class="line-number">1</div>');
    expect(markup).toContain('class="line-number">2</div>');
    expect(markup).toContain('class="line-number">3</div>');
  });

  it('marks a diagnostic line without altering the source', () => {
    const markup = renderToStaticMarkup(
      <CodeEditor
        source={'x=1;\nprint missing;'}
        diagnostics={[
          {
            code: 'ASTRA-S001',
            phase: 'semantic',
            message: 'Unassigned variable',
            span: { start: 11, end: 18, line: 2, column: 7 },
          },
        ]}
        onChange={() => undefined}
      />,
    );
    expect(markup).toContain('class="line-number has-diagnostic">2</div>');
    expect(markup).toContain('print missing;');
  });
});
