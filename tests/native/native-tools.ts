import { spawnSync } from 'node:child_process';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { basename, dirname, join, resolve } from 'node:path';

export type NativeTool = { readonly command: string; readonly version: string };

export function runNative(
  command: string,
  args: readonly string[],
  cwd?: string,
  timeout = 10_000,
  maxBuffer = 256 * 1024,
): string {
  const result = spawnSync(command, args, {
    encoding: 'utf8',
    cwd,
    timeout,
    maxBuffer,
    windowsHide: true,
  });
  if (result.error || result.status !== 0) {
    throw new Error(
      `${command} failed (${String(result.status)}): ${result.error?.message ?? result.stderr}`,
    );
  }
  return result.stdout.replace(/\r\n/g, '\n');
}

function version(command: string): string | undefined {
  try {
    return runNative(command, ['--version'], undefined, 5000).trim().split('\n')[0];
  } catch {
    return undefined;
  }
}

export function findCompiler(): NativeTool | undefined {
  for (const command of ['cc', 'gcc', 'clang']) {
    const info = version(command);
    if (info && /\b(cc|gcc|clang)\b/i.test(info)) return { command, version: info };
  }
  return undefined;
}

export function findPython(): NativeTool | undefined {
  for (const candidate of ['python3', 'python', 'py']) {
    const info = version(candidate);
    if (info?.startsWith('Python 3.')) {
      // Resolve launchers to the interpreter itself so timeout kills the actual process.
      const command = runNative(
        candidate,
        ['-c', 'import sys; print(sys.executable)'],
        undefined,
        5000,
      ).trim();
      return { command, version: info };
    }
  }
  return undefined;
}

export function withNativeDirectory<T>(action: (directory: string) => T): T {
  const directory = mkdtempSync(join(tmpdir(), 'astra-native-'));
  const absolute = resolve(directory);
  if (dirname(absolute) !== resolve(tmpdir()) || !basename(absolute).startsWith('astra-native-')) {
    throw new Error('Unexpected native verification cleanup path.');
  }
  try {
    return action(directory);
  } finally {
    rmSync(absolute, { recursive: true, force: true });
  }
}
