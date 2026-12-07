import js from '@eslint/js';
import tseslint from 'typescript-eslint';
export default tseslint.config(
  { ignores: ['coverage/**'] },{ ignores: ['dist/**', 'node_modules/**', 'playwright-report/**', 'test-results/**', 'tools/**'] }, { files: ['**/*.ts'], extends: [js.configs.recommended, ...tseslint.configs.recommended] });
