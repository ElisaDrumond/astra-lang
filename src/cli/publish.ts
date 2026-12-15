import { lstat, mkdir, mkdtemp, readFile, rename, rm, writeFile } from 'node:fs/promises';
import { basename, dirname, join, resolve } from 'node:path';
import type { ToolchainArtifacts } from '../core/toolchain';

const MARKER = '.astra-toolchain';

function json(value: unknown): string {
  return JSON.stringify(value, null, 2) + '\n';
}

/** Only replace directories created by Astra, never arbitrary user directories. */
export async function clearArtifacts(directory: string): Promise<void> {
  const target = resolve(directory);
  try {
    const info = await lstat(target);
    if (!info.isDirectory() || info.isSymbolicLink()) {
      throw new Error('Output path must be a directory, not a file or symbolic link.');
    }
  } catch (error) {
    if (error instanceof Error && 'code' in error && error.code === 'ENOENT') return;
    throw error;
  }

  const marker = await readFile(join(target, MARKER), 'utf8').catch(() => '');
  if (marker !== 'astra-toolchain-v1\n') {
    throw new Error('Refusing to replace an output directory not owned by Astra.');
  }
  await rm(target, { recursive: true });
}

/** Publish a complete artifact set via a sibling temporary directory. */
export async function publishArtifacts(
  directory: string,
  artifacts: ToolchainArtifacts,
): Promise<void> {
  const target = resolve(directory);
  await mkdir(dirname(target), { recursive: true });
  const temporary = await mkdtemp(join(dirname(target), `.${basename(target)}-astra-`));
  try {
    const files: Record<string, string | Uint8Array> = {
      [MARKER]: 'astra-toolchain-v1\n',
      'tokens.json': json(artifacts.tokens),
      'ast.json': json(artifacts.ast),
      'optimized-ast.json': json(artifacts.optimizedAst),
      'trace.json': json(artifacts.execution.trace),
      'output.txt': artifacts.execution.output.map((value) => `${String(value)}\n`).join(''),
      'program.c': artifacts.c,
      'program.py': artifacts.python,
      'program.wat': artifacts.wat,
      'program.wasm': artifacts.wasm,
      'optimization.json': json(artifacts.optimization),
    };
    for (const [name, value] of Object.entries(files)) {
      await writeFile(join(temporary, name), value);
    }
    await rename(temporary, target);
  } finally {
    await rm(temporary, { recursive: true, force: true });
  }
}
