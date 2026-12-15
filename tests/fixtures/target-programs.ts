import { readFileSync } from 'node:fs';
import type { Program } from '../../src/core/ast/nodes';
import { tokenize } from '../../src/core/lexer/tokenize';
import { parse } from '../../src/core/parser/parse';
import { validate } from '../../src/core/semantic/validate';

export function parseTargetProgram(source: string): Program {
  const tokens = tokenize(source);
  if (!tokens.ok) throw new Error(JSON.stringify(tokens.diagnostics));
  const ast = parse(tokens.value);
  if (!ast.ok) throw new Error(JSON.stringify(ast.diagnostics));
  return ast.value;
}

export function validatedTargetProgram(source: string): Program {
  const result = validate(parseTargetProgram(source));
  if (!result.ok) throw new Error(JSON.stringify(result.diagnostics));
  return result.value;
}

export const TARGET_PROGRAMS = [
  {
    name: 'maximum-loop-depth',
    source: 'x=1;' + 'while(x>0){'.repeat(128) + 'x=0;' + '}'.repeat(128) + 'print x;',
  },
  { name: 'maximum-unary-depth', source: 'print ' + '-'.repeat(128) + '1;' },
  {
    name: 'maximum-expression-depth',
    source: 'print ' + Array<string>(129).fill('1').join('+') + ';',
  },
  { name: 'maximum-control-depth', source: 'if(1==1){'.repeat(128) + 'print 1;' + '}'.repeat(128) },
  {
    name: 'canonical',
    source: readFileSync(new URL('../../examples/main.astra', import.meta.url), 'utf8'),
  },
  { name: 'precedence', source: 'print 2+3*4;print (2+3)*4;print 8-3-2;print -2*3;' },
  {
    name: 'overflow',
    source:
      'print 2147483647+1;print -2147483647-2;print 65536*65536;print 2147483647*2147483647;print -(-2147483647-1);print 0-0;',
  },
  {
    name: 'signed-comparisons',
    source: 'x=2147483647+1;if(x<0){print x;}if(x>0){print 99;}if(x==-2147483647-1){print 1;}',
  },
  {
    name: 'nested',
    source:
      'x=2;total=0;while(x>0){y=2;while(y>0){if(y==1){total=total+x;}y=y-1;}x=x-1;}print total;',
  },
  { name: 'global-body-storage', source: 'x=0;if(1==1){y=2;x=y;}while(x>0){z=x;x=x-1;}print x;' },
  {
    name: 'keywords-and-prototypes',
    source:
      'int=1;class=2;constructor=3;__proto__=4;def=5;lambda=6;main=7;astra_i32=8;v0=9;print int+class+constructor+__proto__+def+lambda+main+astra_i32+v0;',
  },
  { name: 'empty-program', source: '' },
  { name: 'empty-bodies', source: 'if(1==1){}while(1<0){}' },
  { name: 'unused-targets', source: 'unused=1;if(1==0){hidden=2;}' },
  { name: 'reassignment', source: 'x=1;x=x+1;x=x*x;print x;' },
  { name: 'zero-iteration', source: 'x=0;while(x>0){x=x-1;}if(x>0){print 99;}print x;' },
] as const;
