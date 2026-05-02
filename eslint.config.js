const tsParser = require('@typescript-eslint/parser');
const noNativeFetch = require('./eslint-rules/no-native-fetch');

/** @type {import('eslint').Linter.FlatConfig[]} */
module.exports = [
  {
    // Apply the no-native-fetch rule only to frontend source files
    files: ['frontend/src/**/*.{ts,tsx}'],
    languageOptions: {
      parser: tsParser,
      parserOptions: {
        ecmaVersion: 2020,
        sourceType: 'module',
        ecmaFeatures: { jsx: true },
      },
    },
    plugins: {
      local: {
        rules: {
          'no-native-fetch': noNativeFetch,
        },
      },
    },
    rules: {
      'local/no-native-fetch': 'error',
    },
  },
];
