import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { App } from '../src/playground/App';

describe('Stardust shell', () => {
  it('renders the editor, mascot, controls and honest initial state', () => {
    const markup = renderToStaticMarkup(<App />);
    expect(markup).toContain('<h1>Astra Language</h1>');
    expect(markup).toContain('Daijin, astronaut cat');
    expect(markup).toContain('Run All');
    expect(markup).toContain('data-theme="daydream"');
    expect(markup).toContain('Midnight Stardust dark theme');
    expect(markup).toContain('Safety Demo');
    expect(markup).toContain('Build, interpret, execute WASM and compare outputs.');
    expect(markup).toContain('Run Astra');
    expect(markup).toContain('Run WASM');
    expect(markup).toContain('Run Astra to begin.');
    expect(markup).toContain('Your real compiler artifacts will appear here');
  });
});
