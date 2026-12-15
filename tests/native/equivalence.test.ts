import { existsSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { platform, env } from 'node:process';
import { describe, expect, it } from 'vitest';
import { interpret } from '../../src/core/interpreter/interpret';
import { optimize } from '../../src/core/optimizer/optimize';
import { generateC } from '../../src/core/transpilers/c/generate-c';
import { generatePython } from '../../src/core/transpilers/python/generate-python';
import { TARGET_PROGRAMS, validatedTargetProgram } from '../fixtures/target-programs';
import { findCompiler, findPython, runNative, withNativeDirectory } from './native-tools';

const compiler = findCompiler();
const python = findPython();
const required = env.ASTRA_NATIVE_REQUIRED === '1';
if (required && (!compiler || !python)) {
  throw new Error(
    'Required native verification needs a C11 compiler and Python 3; skipping is forbidden.',
  );
}
console.info(
  `C compiler: ${compiler?.version ?? 'UNAVAILABLE: C execution tests will be skipped'}`,
);
console.info(`Python: ${python?.version ?? 'UNAVAILABLE: Python execution tests will be skipped'}`);

const C_FLAGS = [
  '-std=c11',
  '-Wall',
  '-Wextra',
  '-Wpedantic',
  '-Werror',
  '-Wconversion',
  '-Wsign-conversion',
];

describe.each([
  { target: 'C', tool: compiler },
  { target: 'Python', tool: python },
])('T13 native $target equivalence', ({ target, tool }) => {
  it.skipIf(!tool).each(TARGET_PROGRAMS)(
    '$name: original and optimized targets match both interpreters',
    ({ source }) => {
      if (!tool) throw new Error('Native tool unavailable.');
      const original = validatedTargetProgram(source);
      const optimized = optimize(original).program;
      const originalExecution = interpret(original);
      const optimizedExecution = interpret(optimized);
      if (!originalExecution.ok || !optimizedExecution.ok)
        throw new Error('Interpreter verification failed.');
      expect(optimizedExecution.value.output).toEqual(originalExecution.value.output);
      expect(optimizedExecution.value.variables).toEqual(originalExecution.value.variables);
      const expected = originalExecution.value.output.map((value) => `${String(value)}\n`).join('');
      withNativeDirectory((directory) => {
        for (const [variant, ast] of [
          ['original', original],
          ['optimized', optimized],
        ] as const) {
          if (target === 'C') {
            const file = join(directory, `${variant}.c`);
            const executable = join(directory, platform === 'win32' ? `${variant}.exe` : variant);
            writeFileSync(file, generateC(ast), 'utf8');
            runNative(tool.command, [...C_FLAGS, file, '-o', executable], directory);
            expect(runNative(executable, [], directory, 3000)).toBe(expected);
          } else {
            const file = join(directory, `${variant}.py`);
            writeFileSync(file, generatePython(ast), 'utf8');
            expect(runNative(tool.command, ['-I', file], directory, 3000)).toBe(expected);
          }
        }
      });
    },
  );
});

describe('native isolation and resource safeguards', () => {
  it('removes temporary directories even when verification fails', () => {
    let used = '';
    expect(() =>
      withNativeDirectory((directory) => {
        used = directory;
        writeFileSync(join(directory, 'fixture.txt'), 'temporary', 'utf8');
        throw new Error('Deliberate verification failure.');
      }),
    ).toThrow('Deliberate verification failure.');
    expect(existsSync(used)).toBe(false);
  });

  it.skipIf(!python)('terminates an infinite Python program on timeout', () => {
    if (!python) throw new Error('Python unavailable.');
    withNativeDirectory((directory) => {
      const file = join(directory, 'loop.py');
      writeFileSync(file, generatePython(validatedTargetProgram('while(1==1){}')), 'utf8');
      expect(() => runNative(python.command, ['-I', file], directory, 300)).toThrow(/ETIMEDOUT/);
    });
  });

  it.skipIf(!python)('bounds stdout from an indefinitely printing native program', () => {
    if (!python) throw new Error('Python unavailable.');
    withNativeDirectory((directory) => {
      const file = join(directory, 'output.py');
      writeFileSync(file, generatePython(validatedTargetProgram('while(1==1){print 0;}')), 'utf8');
      expect(() => runNative(python.command, ['-I', '-u', file], directory, 3000, 1024)).toThrow(
        /ENOBUFS/,
      );
    });
  });
});
