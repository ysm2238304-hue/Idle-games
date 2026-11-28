import globals from 'globals';
export default [{
  files: ['**/*.js'],
  languageOptions: { ecmaVersion: 2023, sourceType: 'module', globals: { ...globals.browser, Phaser: 'readonly', THREE: 'readonly', firebase: 'readonly' } },
  rules: { 'no-undef': 'error', 'no-const-assign': 'error', 'no-dupe-keys': 'error', 'no-unreachable': 'warn', 'no-redeclare': 'error', 'no-func-assign': 'error' },
}];
