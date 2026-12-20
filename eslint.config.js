const reactNativeConfig = require('@react-native/eslint-config/flat');

module.exports = [
  {ignores: ['dist/**', 'node_modules/**', 'ios/**', 'android/**', '.bundle/**']},
  ...reactNativeConfig,
  // This target contains no Flow sources; the template's Flow plugin still
  // invokes an ESLint 8-only API when applied to configuration JavaScript.
  {files: ['**/*.js'], rules: {'ft-flow/define-flow-type': 'off', 'ft-flow/use-flow-type': 'off'}},
  {
    files: ['**/*.ts', '**/*.tsx'],
    rules: {
      '@typescript-eslint/no-unused-vars': ['error', {
        argsIgnorePattern: '^_',
        varsIgnorePattern: '^_',
        caughtErrorsIgnorePattern: '^_',
      }],
    },
  },
];
