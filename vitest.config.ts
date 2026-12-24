import tailwindcss from '@tailwindcss/vite';
import { playwright } from '@vitest/browser-playwright';
import { defineConfig } from 'vitest/config';

export default defineConfig({
  plugins: [tailwindcss()],
  test: {
    projects: [
      {
        // Component tests: real DOM in Chromium (Vitest browser mode).
        extends: true,
        test: {
          name: 'browser',
          include: ['src/**/*.test.ts'],
          browser: {
            enabled: true,
            provider: playwright(),
            instances: [{ browser: 'chromium' }],
          },
        },
      },
      {
        // Packaging guards: run in Node because they spawn `npm pack` and the CLI.
        test: {
          name: 'package',
          environment: 'node',
          include: ['test/**/*.test.ts'],
        },
      },
    ],
    coverage: {
      provider: 'v8',
      reporter: ['text-summary', 'text'],
      include: ['src/**/*.ts'],
      exclude: [
        'src/**/*.test.ts',
        'src/**/*.stories.ts',
        'src/**/*.styles.ts',
        'src/**/*.d.ts',
        'src/index.ts',
        'src/react.ts',
        'src/test-utils/**',
        'src/__type-checks__/**',
      ],
      thresholds: {
        lines: 80,
        statements: 80,
        functions: 80,
        branches: 70,
      },
    },
  },
});
