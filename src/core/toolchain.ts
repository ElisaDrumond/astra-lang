import type { Program } from './ast/nodes';
import type { Execution } from './interpreter/execution';
import { interpret } from './interpreter/interpret';
import type { Token } from './lexer/token';
import { tokenize } from './lexer/tokenize';
import type { OptimizationRecord } from './optimizer/optimization';
import { optimize } from './optimizer/optimize';
import { parse } from './parser/parse';
import type { Result } from './result';
import { validate } from './semantic/validate';
import { generateC } from './transpilers/c/generate-c';
import { generatePython } from './transpilers/python/generate-python';
import { assembleWat } from './wasm/assemble-wat';
import { generateWat } from './wasm/generate-wat';

export type ToolchainArtifacts = {
  readonly tokens: readonly Token[];
  readonly ast: Program;
  readonly optimizedAst: Program;
  readonly optimization: readonly OptimizationRecord[];
  readonly execution: Execution;
  readonly c: string;
  readonly python: string;
  readonly wat: string;
  readonly wasm: Uint8Array;
};

/** Compile and interpret source without filesystem or UI dependencies. */
export async function buildToolchain(source: string): Promise<Result<ToolchainArtifacts>> {
  const tokens = tokenize(source);
  if (!tokens.ok) return tokens;
  const parsed = parse(tokens.value);
  if (!parsed.ok) return parsed;
  const validated = validate(parsed.value);
  if (!validated.ok) return validated;
  const execution = interpret(validated.value);
  if (!execution.ok) return execution;
  const optimized = optimize(validated.value);
  const wat = generateWat(optimized.program);
  const wasm = await assembleWat(wat);
  if (!wasm.ok) return wasm;
  return {
    ok: true,
    value: {
      tokens: tokens.value,
      ast: validated.value,
      optimizedAst: optimized.program,
      optimization: optimized.records,
      execution: execution.value,
      c: generateC(optimized.program),
      python: generatePython(optimized.program),
      wat,
      wasm: wasm.value,
    },
  };
}
