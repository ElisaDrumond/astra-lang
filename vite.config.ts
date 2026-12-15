import react from '@vitejs/plugin-react';
import { defineConfig } from 'vitest/config';

export default defineConfig({
  plugins: [react()],
  build: {
    outDir: 'dist/web',
  },
  test: {
    environment: 'node',
    include: ['tests/**/*.test.ts', 'tests/**/*.test.tsx'],
    exclude: ['tests/native/**'],
    coverage: {
      provider: 'v8',
      all: true,
      include: ['src/core/**/*.ts'],
      exclude: [
        'src/core/ast/nodes.ts',
        'src/core/diagnostic.ts',
        'src/core/source-span.ts',
        'src/core/result.ts',
        'src/core/lexer/token.ts',
        'src/core/optimizer/optimization.ts',
      ],
      reporter: ['text', 'html', 'lcov', 'json-summary'],
      thresholds: { statements: 90, branches: 85, functions: 90, lines: 90 },
    },
  },
});
