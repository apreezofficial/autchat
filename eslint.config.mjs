import { defineConfig, globalIgnores } from 'eslint/config';

export default defineConfig([
  globalIgnores([
    '**/node_modules/**',
    '**/dist/**',
    '**/build/**',
    '**/.next/**',
    '**/coverage/**',
    '**/.turbo/**',
    'pnpm-lock.yaml',
  ]),
  {
    files: ['**/*.{js,mjs,cjs}'],
    rules: {},
  },
]);
