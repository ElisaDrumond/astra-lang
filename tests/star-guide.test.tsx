import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { StarGuide } from '../src/playground/StarGuide';

describe('Star Guide', () => {
  it('renders a standalone documentation workspace with chapter navigation', () => {
    const markup = renderToStaticMarkup(<StarGuide onBack={() => undefined} />);
    expect(markup).toContain('Guide chapters');
    expect(markup).toContain('Constant folding');
    expect(markup).toContain('Safety &amp; diagnostics');
    expect(markup).toContain('Back to Playground');
    expect(markup).not.toContain('Cosmic Console');
    expect(markup).not.toContain('Source Editor');
  });
});
