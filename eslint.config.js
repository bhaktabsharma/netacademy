import js from '@eslint/js';
import ts from 'typescript-eslint';

export default ts.config(
  { ignores: ['dist'] },
  js.configs.recommended,
  ...ts.configs.recommended,
  // empty catch is deliberate around browser storage
  { rules: { 'no-empty': ['error', { allowEmptyCatch: true }] } },
  { files: ['scripts/**/*.mjs'], languageOptions: { globals: { process: 'readonly', console: 'readonly', fetch: 'readonly', URLSearchParams: 'readonly', Buffer: 'readonly' } } },
);
