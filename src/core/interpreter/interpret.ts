import type { Compare, Program, Statement } from '../ast/nodes';
import type { Diagnostic } from '../diagnostic';
import type { Result } from '../result';
import { validate } from '../semantic/validate';
import type { Span } from '../source-span';
import { evaluate, evaluateCondition } from './evaluate';
import { DEFAULT_LIMITS, MAX_SNAPSHOT_UNITS } from './execution';
import type { Execution, Limits, Snapshot, TraceEvent } from './execution';

class RuntimeFailure extends Error {
  constructor(readonly diagnostic: Diagnostic) {
    super(diagnostic.message);
  }
}

function budgetFailure(message: string, span: Span): never {
  throw new RuntimeFailure({ code: 'ASTRA-R001', phase: 'runtime', message, span: { ...span } });
}

class Interpreter {
  private readonly environment = new Map<string, number>();
  private readonly output: number[] = [];
  private readonly trace: TraceEvent[] = [];
  private steps = 0;
  private snapshotUnits = 0;

  constructor(private readonly limits: Limits) {}

  private begin(span: Span, isPrint = false): void {
    if (this.steps >= this.limits.maxSteps) {
      budgetFailure('Step budget exceeded; increase maxSteps or simplify the program.', span);
    }
    this.steps += 1;
    if (this.trace.length >= this.limits.maxTrace) {
      budgetFailure('Trace budget exceeded; increase maxTrace or simplify the program.', span);
    }
    if (isPrint && this.output.length >= this.limits.maxOutput) {
      budgetFailure('Output budget exceeded; increase maxOutput or print fewer values.', span);
    }
  }

  private snapshot(span: Span): Snapshot {
    const cost = 1 + this.environment.size;
    if (cost > MAX_SNAPSHOT_UNITS - this.snapshotUnits) {
      budgetFailure(
        'Cumulative snapshot budget exceeded; reduce variables or execution events.',
        span,
      );
    }
    this.snapshotUnits += cost;
    const values = Object.fromEntries(this.environment);
    Object.setPrototypeOf(values, null);
    return Object.freeze(values);
  }

  private record(event: Omit<TraceEvent, 'step' | 'variables'>): void {
    this.trace.push(
      Object.freeze({
        ...event,
        span: Object.freeze({ ...event.span }),
        step: this.steps,
        variables: this.snapshot(event.span),
      }),
    );
  }

  private condition(condition: Compare): boolean {
    this.begin(condition.span);
    const value = evaluateCondition(condition, this.environment);
    this.record({ kind: 'condition', condition: value, span: condition.span });
    return value;
  }

  private statements(statements: readonly Statement[]): void {
    for (const statement of statements) {
      switch (statement.kind) {
        case 'Assign': {
          this.begin(statement.span);
          const value = evaluate(statement.value, this.environment);
          this.environment.set(statement.name, value);
          this.record({ kind: 'assign', name: statement.name, value, span: statement.span });
          break;
        }
        case 'Print': {
          this.begin(statement.span, true);
          const output = evaluate(statement.value, this.environment);
          this.output.push(output);
          this.record({ kind: 'print', output, span: statement.span });
          break;
        }
        case 'If':
          if (this.condition(statement.condition)) this.statements(statement.body);
          break;
        case 'While':
          while (this.condition(statement.condition)) this.statements(statement.body);
          break;
      }
    }
  }

  run(program: Program): Execution {
    this.statements(program.statements);
    return Object.freeze({
      output: Object.freeze(this.output),
      variables: this.snapshot(program.span),
      trace: Object.freeze(this.trace),
    });
  }
}

function validLimits(limits: unknown): limits is Limits {
  return (
    typeof limits === 'object' &&
    limits !== null &&
    'maxSteps' in limits &&
    'maxOutput' in limits &&
    'maxTrace' in limits &&
    [limits.maxSteps, limits.maxOutput, limits.maxTrace].every(
      (value) => typeof value === 'number' && Number.isSafeInteger(value) && value >= 0,
    )
  );
}

/** Revalidate the typed, parser-produced AST before any execution; never cache validation. */
export function interpret(program: Program, limits: Limits = DEFAULT_LIMITS): Result<Execution> {
  if (!validLimits(limits)) {
    return {
      ok: false,
      diagnostics: [
        {
          code: 'ASTRA-R004',
          phase: 'runtime',
          span: program.span,
          message:
            'Invalid limits: maxSteps, maxOutput and maxTrace must be nonnegative safe integers.',
        },
      ],
    };
  }
  const validation = validate(program);
  if (!validation.ok) {
    return {
      ok: false,
      diagnostics: validation.diagnostics.map((diagnostic) => ({
        ...diagnostic,
        code: 'ASTRA-R005',
        phase: 'runtime',
        message: `Execution requires successful semantic validation. ${diagnostic.message}`,
      })),
    };
  }
  try {
    return { ok: true, value: new Interpreter({ ...limits }).run(validation.value) };
  } catch (error) {
    if (error instanceof RuntimeFailure) return { ok: false, diagnostics: [error.diagnostic] };
    throw error;
  }
}
