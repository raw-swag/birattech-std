import js from '@eslint/js';
import tseslint from 'typescript-eslint';
import reactHooks from 'eslint-plugin-react-hooks';
import reactRefresh from 'eslint-plugin-react-refresh';

export default tseslint.config(
  {
    ignores: ['out/**', 'dist/**', 'node_modules/**', 'coverage/**'],
  },
  js.configs.recommended,
  ...tseslint.configs.recommended,
  {
    files: ['src/renderer/**/*.{ts,tsx}'],
    plugins: {
      'react-hooks': reactHooks,
      'react-refresh': reactRefresh,
    },
    rules: {
      ...reactHooks.configs.recommended.rules,
      'react-refresh/only-export-components': ['warn', { allowConstantExport: true }],
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            {
              group: ['@main/*', '**/main/*', 'electron', 'node:*', 'fs', 'path', 'os', 'child_process'],
              message: 'Renderer code must not import from main, electron, or Node.js builtins.',
            },
          ],
        },
      ],
    },
  },
  {
    files: ['src/shared/**/*.ts'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            {
              group: [
                '@main/*',
                '@renderer/*',
                '**/main/*',
                '**/renderer/*',
                'electron',
                'react',
                'react-dom',
                'node:*',
                'fs',
                'path',
                'os',
                'child_process',
              ],
              message: 'Shared code must remain pure and cannot import Electron, React, main, renderer, or Node.js builtins.',
            },
          ],
        },
      ],
    },
  },
  {
    files: ['src/main/features/**/*.ts'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            {
              group: ['@main/features/*', '../features/*'],
              message: 'Main features must not import other features directly.',
            },
          ],
        },
      ],
    },
  },
);
