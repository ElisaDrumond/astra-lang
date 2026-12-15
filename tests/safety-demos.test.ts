import { describe, expect, it } from 'vitest';
import { buildToolchain } from '../src/core/toolchain';
import { EXAMPLES, getSafetyDemo } from '../src/playground/examples';

describe('Safety demonstrations', () => {
  it.each(['invalid.astra', 'orbit.astra'])(
    'recognizes the intended diagnostic for %s',
    async (file) => {
      const example = EXAMPLES.find((item) => item.file === file);
      if (!example) throw new Error('Missing safety example.');
      const demo = getSafetyDemo(file, example.source);
      expect(demo).toBeDefined();
      const result = await buildToolchain(example.source);
      expect(result).toMatchObject({ ok: false, diagnostics: [{ code: demo?.code }] });
      expect(getSafetyDemo(file, 'print 1;')).toBeUndefined();
    },
  );

  it('does not classify normal programs as safety demos', () => {
    expect(getSafetyDemo(EXAMPLES[0].file, EXAMPLES[0].source)).toBeUndefined();
  });
});
