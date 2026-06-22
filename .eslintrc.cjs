/* eslint-env node */
module.exports = {
  root: true,
  env: { browser: true, es2021: true },
  parser: '@typescript-eslint/parser',
  parserOptions: {
    ecmaVersion: 'latest',
    sourceType: 'module',
    project: ['./tsconfig.json', './tsconfig.node.json'],
    tsconfigRootDir: __dirname,
  },
  settings: {
    react: { version: 'detect' },
    'import/resolver': {
      typescript: { project: './tsconfig.json' },
    },
  },
  plugins: ['react', 'react-hooks', '@typescript-eslint', 'jsx-a11y', 'import'],
  extends: [
    'airbnb',
    'airbnb-typescript',
    'airbnb/hooks',
    'plugin:@typescript-eslint/recommended',
    'prettier',
  ],
  rules: {
    // Vite uses the automatic JSX runtime, so React need not be in scope.
    'react/react-in-jsx-scope': 'off',
    // Named exports everywhere keeps imports consistent and refactor-friendly.
    'import/prefer-default-export': 'off',
    // Redux Toolkit slices mutate the Immer draft `state`; this is intentional.
    'no-param-reassign': ['error', { props: true, ignorePropertyModificationsFor: ['state'] }],
    // Project standard: keep functions small; the spec mandates <= 40 lines.
    'max-lines-per-function': ['error', { max: 40, skipBlankLines: true, skipComments: true }],
    'no-magic-numbers': [
      'error',
      {
        ignore: [-1, 0, 1, 2, 100, 1000],
        ignoreArrayIndexes: true,
        ignoreDefaultValues: true,
        enforceConst: true,
      },
    ],
    // Allow .tsx for JSX files.
    'react/jsx-filename-extension': ['error', { extensions: ['.tsx'] }],
    // Vite resolves type-only dev deps; avoid false positives for config/test files.
    'import/no-extraneous-dependencies': [
      'error',
      { devDependencies: ['**/*.test.ts', '**/*.test.tsx', 'vite.config.ts'] },
    ],
    // Default props are not used with TS interfaces + default params.
    'react/require-default-props': 'off',
    'react/jsx-props-no-spreading': 'off',
  },
  overrides: [
    {
      // The constants module is the one place literals are allowed to live.
      files: ['**/constants.ts'],
      rules: { 'no-magic-numbers': 'off' },
    },
    {
      // RTK Query endpoint builders are declarative config, not logic.
      files: ['**/services/api/*.ts'],
      rules: { 'max-lines-per-function': 'off' },
    },
    {
      files: ['*.test.ts', '*.test.tsx'],
      rules: { 'no-magic-numbers': 'off', 'max-lines-per-function': 'off' },
    },
  ],
  ignorePatterns: [
    'dist',
    'node_modules',
    '.eslintrc.cjs',
    'vite.config.ts',
    'vite.config.d.ts',
    '*.tsbuildinfo',
  ],
};
