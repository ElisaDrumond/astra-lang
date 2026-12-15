import { readFile } from 'node:fs/promises';
import { isAbsolute, relative, resolve, sep } from 'node:path';
import { buildToolchain } from '../core/toolchain';
import { clearArtifacts, publishArtifacts } from './publish';

type Logger = (message: string) => void;

export async function runCli(
  args: readonly string[],
  log: Logger = console.log,
  reportError: Logger = console.error,
): Promise<number> {
  if (args.length > 2 || args.includes('--help')) {
    log('Usage: npm run toolchain -- [source.astra] [output-directory]');
    return args.length === 1 && args[0] === '--help' ? 0 : 1;
  }
  const source = resolve(args[0] ?? 'examples/main.astra');
  const output = resolve(args[1] ?? 'dist/toolchain');

  try {
    const fromOutput = relative(output, source);
    if (
      fromOutput === '' ||
      (!isAbsolute(fromOutput) && fromOutput !== '..' && !fromOutput.startsWith('..' + sep))
    ) {
      throw new Error('Source file must not be inside the output directory.');
    }
    await clearArtifacts(output);
    const result = await buildToolchain(await readFile(source, 'utf8'));
    if (!result.ok) {
      for (const diagnostic of result.diagnostics) {
        const location = diagnostic.span
          ? `:${String(diagnostic.span.line)}:${String(diagnostic.span.column)}`
          : '';
        reportError(`${source}${location} ${diagnostic.code}: ${diagnostic.message}`);
      }
      return 1;
    }
    await publishArtifacts(output, result.value);
    log(`Astra: generated 10 artifacts in ${output}`);
    return 0;
  } catch (error) {
    reportError(error instanceof Error ? error.message : 'Unexpected toolchain failure.');
    return 1;
  }
}
