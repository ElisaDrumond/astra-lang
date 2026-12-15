import type { Program } from '../ast/nodes';
import type { Diagnostic } from '../diagnostic';
import { collectAssignedNames } from '../semantic/collect-assigned-names';
import { validate } from '../semantic/validate';

/** Calling a string-returning generator with an invalid Program violates its precondition. */
export class GenerationContractError extends Error {
  constructor(readonly diagnostics: readonly Diagnostic[]) {
    super('Source generation requires successful semantic validation.');
    this.name = 'GenerationContractError';
  }
}

export function createTargetNames(program: Program): ReadonlyMap<string, string> {
  const validation = validate(program);
  if (!validation.ok) throw new GenerationContractError(validation.diagnostics);
  return new Map(
    collectAssignedNames(validation.value).map((name, index) => [name, `v${String(index)}`]),
  );
}

export function targetName(names: ReadonlyMap<string, string>, name: string): string {
  const target = names.get(name);
  if (target === undefined) throw new Error('Validated variable has no generated name.');
  return target;
}
