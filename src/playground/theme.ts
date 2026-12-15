export type Theme = 'daydream' | 'midnight';

const KEY = 'astra-theme';

export function readTheme(): Theme {
  try {
    return typeof window !== 'undefined' && window.localStorage.getItem(KEY) === 'midnight'
      ? 'midnight'
      : 'daydream';
  } catch {
    return 'daydream';
  }
}

export function saveTheme(theme: Theme): void {
  try {
    if (typeof window !== 'undefined') window.localStorage.setItem(KEY, theme);
  } catch {
    // Storage may be disabled; the current session remains usable.
  }
}
