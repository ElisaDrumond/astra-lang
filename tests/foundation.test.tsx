import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { App } from '../src/playground/App';

describe('foundation', () => {
  it('renders the React entry component with an honest availability message', () => {
    const markup = renderToStaticMarkup(<App />);

    expect(markup).toContain('<h1>Astra Language</h1>');
    expect(markup).toContain('Language execution and the playground are not available yet.');
  });
});
