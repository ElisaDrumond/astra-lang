import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    include: ['tests/native/**/*.test.ts'],
    environment: 'node',
    coverage: { enabled: false },
    testTimeout: 30_000,
  },
});
