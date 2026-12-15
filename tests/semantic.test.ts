import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import type { Program } from '../src/core/ast/nodes';
import { tokenize } from '../src/core/lexer/tokenize';
import { parse } from '../src/core/parser/parse';
import { collectAssignedNames } from '../src/core/semantic/collect-assigned-names';
import { validate } from '../src/core/semantic/validate';

function program(source: string): Program {
  const tokens = tokenize(source);
  if (!tokens.ok) throw new Error(JSON.stringify(tokens.diagnostics));
  const ast = parse(tokens.value);
  if (!ast.ok) throw new Error(JSON.stringify(ast.diagnostics));
  return ast.value;
}

function errorOf(source: string, name: string) {
  const result = validate(program(source));
  if (result.ok) throw new Error('Expected a semantic diagnostic.');
  expect(result).not.toHaveProperty('value');
  expect(result.diagnostics).toHaveLength(1);
  const diagnostic = result.diagnostics[0];
  if (!diagnostic) throw new Error('Expected a diagnostic.');
  expect(diagnostic).toMatchObject({ code: 'ASTRA-S001', phase: 'semantic' });
  expect(diagnostic.message).toContain(`"${name}"`);
  expect(diagnostic.message).toContain('assign it before reading it');
  return diagnostic;
}

describe('T05: sequential definite assignment', () => {
  it.each([
    '',
    '// empty',
    'x=1;',
    'x=1;x=2;print x;',
    'x=1;x=x+1;',
    'x=1;y=x;print y;',
    'x=1;y=2;print -x+y*x-y;',
    'x=1; if(x>0){} while(x<2){} if(x==1){}',
    'print 2147483647+1;',
    'print -2147483647-1;',
  ])('accepts %j and returns the identical Program', (source) => {
    const ast = program(source);
    const result = validate(ast);
    expect(result.ok).toBe(true);
    if (!result.ok) throw new Error('Expected successful validation.');
    expect(result.value).toBe(ast);
  });

  it.each([
    ['print x;', 'x'],
    ['x=y;', 'y'],
    ['x=x;', 'x'],
    ['x=x+1;', 'x'],
    ['print x; x=1;', 'x'],
    ['print -x;', 'x'],
    ['x=-y;', 'y'],
    ['print 1+x;', 'x'],
    ['print x+1;', 'x'],
    ['print 1-x;', 'x'],
    ['print 1*x;', 'x'],
    ['x=1; print x+y;', 'y'],
    ['if(x>0){}', 'x'],
    ['if(0<x){}', 'x'],
    ['while(x<0){}', 'x'],
    ['while(0==x){}', 'x'],
    ['if(-x+1>0){}', 'x'],
    ['print X; x=1;', 'X'],
  ])('rejects the first unassigned read in %j', (source, name) => {
    errorOf(source, name);
  });

  it('reports the first read in source order, including inside conditions and bodies', () => {
    errorOf('print left+right; print later;', 'left');
    errorOf('if(condition>other){print body;}', 'condition');
    errorOf('if(1==1){print inner;} print outer;', 'inner');
    errorOf('x=1; print x+(-missing*other);', 'missing');
  });

  it('reports the original UTF-16 span, CRLF line and tab column', () => {
    expect(errorOf('x=1;\r\n\tprint missing;', 'missing').span).toEqual({
      start: 13,
      end: 20,
      line: 2,
      column: 8,
    });
    expect(errorOf('//😀\nprint x;', 'x').span).toEqual({
      start: 11,
      end: 12,
      line: 2,
      column: 7,
    });
  });

  it('retains the documented grouped Variable span for a parenthesized read', () => {
    expect(errorOf('print ((missing));', 'missing').span).toEqual({
      start: 6,
      end: 17,
      line: 1,
      column: 7,
    });
  });
});

describe('T06: conservative control-flow analysis', () => {
  it.each(['if', 'while'])('allows local sequential assignments in a %s body', (keyword) => {
    const ast = program(`${keyword}(1==1){x=1;y=x;x=x+1;print y;}`);
    expect(validate(ast)).toEqual({ ok: true, value: ast });
  });

  it.each(['if', 'while'])('discards newly assigned names after a %s body', (keyword) => {
    errorOf(`${keyword}(1==1){x=1;} print x;`, 'x');
    errorOf(`${keyword}(1==1){x=1;} x=x+1;`, 'x');
    errorOf(`${keyword}(1==1){x=1;} if(1==1){print x;}`, 'x');
  });

  it.each(['if', 'while'])(
    'preserves incoming assignments and validates conditions before a %s body',
    (keyword) => {
      const ast = program(`x=1; ${keyword}(x>0){x=x-1;y=x;} print x;`);
      expect(validate(ast)).toEqual({ ok: true, value: ast });
      errorOf(`${keyword}(x>0){x=1;}`, 'x');
    },
  );

  it('does not prove constant conditions or skip unreachable bodies', () => {
    errorOf('if(1==1){x=1;} print x;', 'x');
    errorOf('while(1==1){x=1;} print x;', 'x');
    errorOf('if(1==0){print missing;}', 'missing');
    errorOf('while(1==0){print missing;}', 'missing');
  });

  it('requires initialization before an iteration rather than assuming a previous iteration', () => {
    errorOf('while(1==1){print x;x=1;}', 'x');
  });

  it('supports nested bodies while keeping every incoming set independent', () => {
    const ast = program('x=1; if(x>0){y=x;while(y>0){z=y;x=z;y=y-1;} print y;}print x;');
    expect(validate(ast)).toEqual({ ok: true, value: ast });
    errorOf('if(1==1){while(1==1){x=1;} print x;}', 'x');
    errorOf('while(1==1){if(1==1){x=1;} print x;}', 'x');
    errorOf('if(1==1){x=1;while(x>0){y=x;}} print y;', 'y');
  });

  it('accepts empty blocks and assignments made after a body', () => {
    const ast = program('if(1==1){} while(0<0){} if(1==1){x=1;} x=2;print x;');
    expect(validate(ast)).toEqual({ ok: true, value: ast });
  });
});

describe('assignment target collection and validation boundary', () => {
  it.each([
    'constructor',
    '__proto__',
    'proto',
    'toString',
    'hasOwnProperty',
    'int',
    'class',
    'def',
    'lambda',
    'env',
    'run',
    'v0',
  ])('treats %s as an ordinary variable name', (name) => {
    errorOf(`print ${name};`, name);
    const ast = program(`${name}=1;${name}=${name}+1;print ${name};`);
    expect(validate(ast)).toEqual({ ok: true, value: ast });
    expect(collectAssignedNames(ast)).toEqual([name]);
  });

  it('collects unique assignment targets in depth-first first-encounter source order', () => {
    const ast = program('z=0;if(z==0){b=1;while(b>0){a=2;b=b-1;}c=b;}z=3;d=z;');
    expect(validate(ast)).toEqual({ ok: true, value: ast });
    expect(collectAssignedNames(ast)).toEqual(['z', 'b', 'a', 'c', 'd']);
    expect(collectAssignedNames(ast)).toEqual(['z', 'b', 'a', 'c', 'd']);
  });

  it('distinguishes all targets from definitely assigned names and excludes read-only names', () => {
    const ast = program('if(1==1){local=1;} print local+readOnly;');
    expect(collectAssignedNames(ast)).toEqual(['local']);
    expect(validate(ast).ok).toBe(false);
    errorOf('if(1==1){local=1;} print local+readOnly;', 'local');
    expect(collectAssignedNames(program('print readOnly;'))).toEqual([]);
  });

  it('returns an empty list for programs without assignments', () => {
    expect(collectAssignedNames(program(''))).toEqual([]);
    expect(collectAssignedNames(program('print 0;if(1==1){}'))).toEqual([]);
  });

  it('does not mutate a deeply frozen AST or carry state between calls', () => {
    const ast = program('x=1;if(x>0){y=x;x=y;}print x;');
    const before = structuredClone(ast);
    function freeze(value: unknown): void {
      if (value !== null && typeof value === 'object') {
        for (const child of Object.values(value)) freeze(child);
        Object.freeze(value);
      }
    }
    freeze(ast);
    expect(validate(ast)).toEqual({ ok: true, value: ast });
    expect(collectAssignedNames(ast)).toEqual(['x', 'y']);
    errorOf('print x;', 'x');
    expect(collectAssignedNames(program('z=0;'))).toEqual(['z']);
    expect(validate(ast)).toEqual({ ok: true, value: ast });
    expect(collectAssignedNames(ast)).toEqual(['x', 'y']);
    expect(ast).toEqual(before);
  });

  it('does not mutate a failing AST or leak partial assignments after failure', () => {
    const ast = program('first=1; print missing;');
    const before = structuredClone(ast);
    expect(validate(ast).ok).toBe(false);
    expect(ast).toEqual(before);
    errorOf('print first;', 'first');
  });

  it('validates the actual canonical fixture through lexer and parser without execution', () => {
    const ast = program(readFileSync(new URL('../examples/main.astra', import.meta.url), 'utf8'));
    const result = validate(ast);
    expect(result.ok).toBe(true);
    if (!result.ok) throw new Error('Expected canonical validation to succeed.');
    expect(result.value).toBe(ast);
    expect(collectAssignedNames(result.value)).toEqual(['base', 'factor', 'energy']);
  });

  it('handles parser-approved depth and width without traversing siblings recursively', () => {
    const ast = program('x=1;' + 'if(x>0){'.repeat(128) + '}'.repeat(128));
    expect(validate(ast)).toEqual({ ok: true, value: ast });
    expect(collectAssignedNames(ast)).toEqual(['x']);
    const wide = program('x=0;' + 'x=x+1;'.repeat(10_000));
    expect(validate(wide)).toEqual({ ok: true, value: wide });
    const deepExpression = program('print ' + '-'.repeat(128) + '1;');
    expect(validate(deepExpression)).toEqual({ ok: true, value: deepExpression });
  });
});
