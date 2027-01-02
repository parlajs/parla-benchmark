import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    // CI checks the base out into .base/, whose specs are not ours to run.
    include: ['src/**/*.spec.ts'],
    benchmark: { include: ['src/**/*.bench.ts'] },
    // Production builds run as built, not through vitest's transform.
    server: { deps: { external: [/\/\.tmp\/build\//] } },
    globalSetup: ['./src/libraries.ts'],
  },
});
