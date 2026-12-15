import type { Span } from './source-span';

export type Diagnostic = {
  readonly code: string;
  readonly message: string;
  readonly span?: Span;
  readonly phase: 'lex' | 'parse' | 'semantic' | 'runtime' | 'wasm' | 'build';
};
