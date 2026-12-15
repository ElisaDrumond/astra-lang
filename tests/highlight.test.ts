import { describe, expect, it } from 'vitest';
import { highlightSource } from '../src/playground/highlight';

describe('Editor syntax highlighting', () => {
  it('preserves invalid and incomplete source exactly', () => {
    const source = 'print @;\nwhile (x == 2) {\n// hi\n';
    expect(
      highlightSource(source)
        .map((part) => part.text)
        .join(''),
    ).toBe(source);
  });

  it('distinguishes whole keywords, integers, operators and comments', () => {
    expect(highlightSource('print printx+12;//if')).toEqual([
      { text: 'print', kind: 'keyword' },
      { text: ' printx', kind: 'plain' },
      { text: '+', kind: 'operator' },
      { text: '12', kind: 'number' },
      { text: ';', kind: 'plain' },
      { text: '//if', kind: 'comment' },
    ]);
  });
});
