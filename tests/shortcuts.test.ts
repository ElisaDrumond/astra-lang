import { describe, expect, it } from 'vitest';
import { isRunShortcut } from '../src/playground/shortcuts';

const base = {
  key: 'Enter',
  ctrlKey: false,
  metaKey: false,
  altKey: false,
  shiftKey: false,
  repeat: false,
  isComposing: false,
};

describe('Run All keyboard shortcut', () => {
  it('accepts Ctrl and Command with Enter', () => {
    expect(isRunShortcut({ ...base, ctrlKey: true })).toBe(true);
    expect(isRunShortcut({ ...base, metaKey: true })).toBe(true);
  });

  it('ignores ordinary Enter, other modifiers and held keys', () => {
    expect(isRunShortcut(base)).toBe(false);
    expect(isRunShortcut({ ...base, ctrlKey: true, key: 'a' })).toBe(false);
    expect(isRunShortcut({ ...base, ctrlKey: true, altKey: true })).toBe(false);
    expect(isRunShortcut({ ...base, ctrlKey: true, shiftKey: true })).toBe(false);
    expect(isRunShortcut({ ...base, ctrlKey: true, repeat: true })).toBe(false);
    expect(isRunShortcut({ ...base, ctrlKey: true, isComposing: true })).toBe(false);
  });
});
