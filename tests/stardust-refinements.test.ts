import { afterEach, describe, expect, it, vi } from 'vitest';
import { fitAstZoom } from '../src/playground/ast-layout';
import { readTheme, saveTheme } from '../src/playground/theme';

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('Final Stardust refinements', () => {
  it('fits wide and tall trees without cropping the displayed graph', () => {
    expect(fitAstZoom(2000, 500, 800, 420)).toBe(0.4);
    expect(fitAstZoom(500, 1000, 800, 420)).toBe(0.42);
    expect(fitAstZoom(0, 0, 800, 420)).toBe(0.8);
    expect(fitAstZoom(100, 100, 800, 420)).toBe(1.6);
  });

  it('restores theme preference and tolerates unavailable browser storage', () => {
    const values = new Map<string, string>();
    vi.stubGlobal('window', {
      localStorage: {
        getItem: (key: string) => values.get(key) ?? null,
        setItem: (key: string, value: string) => {
          values.set(key, value);
        },
      },
    });
    expect(readTheme()).toBe('daydream');
    saveTheme('midnight');
    expect(readTheme()).toBe('midnight');
    saveTheme('daydream');
    expect(readTheme()).toBe('daydream');
    vi.stubGlobal('window', {
      get localStorage() {
        throw new Error('Storage blocked');
      },
    });
    expect(readTheme()).toBe('daydream');
    expect(() => {
      saveTheme('midnight');
    }).not.toThrow();
  });
});
