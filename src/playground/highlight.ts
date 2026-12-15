export type HighlightPart = {
  readonly text: string;
  readonly kind: 'plain' | 'keyword' | 'number' | 'operator' | 'comment';
};

/** Tolerant presentation-only scanner: preserve every character, even invalid source. */
export function highlightSource(source: string): HighlightPart[] {
  const parts: HighlightPart[] = [];
  const pattern = /\/\/[^\r\n]*|[A-Za-z_][A-Za-z_0-9]*|[0-9]+|==|[=+*<>-]|[^]/g;
  for (const match of source.matchAll(pattern)) {
    const text = match[0];
    let kind: HighlightPart['kind'] = 'plain';
    if (text.startsWith('//')) kind = 'comment';
    else if (text === 'if' || text === 'while' || text === 'print') kind = 'keyword';
    else if (/^[0-9]+$/.test(text)) kind = 'number';
    else if (/^(?:==|[=+*<>-])$/.test(text)) kind = 'operator';
    const last = parts.at(-1);
    if (last?.kind === kind) {
      parts[parts.length - 1] = { text: last.text + text, kind };
    } else {
      parts.push({ text, kind });
    }
  }
  return parts;
}
