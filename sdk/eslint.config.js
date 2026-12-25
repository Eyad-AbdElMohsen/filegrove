import eslint from '@eslint/js';
import prettier from 'eslint-config-prettier';
import checkFile from 'eslint-plugin-check-file';
import tseslint from 'typescript-eslint';

const KINDS = ['constant', 'error', 'service', 'type', 'utility'];

const KEBAB_CASE = '+([a-z0-9])*(-+([a-z0-9]))';

const TYPE_DECLARATION = {
  selector: 'TSInterfaceDeclaration, TSTypeAliasDeclaration',
  message: 'Declare types in a .type.ts file.',
};

const ENUM_DECLARATION = {
  selector: 'TSEnumDeclaration',
  message: 'Use a union of strings, like the generated API types do.',
};

export default tseslint.config(
  { ignores: ['dist', 'coverage', 'src/api/generated', 'test/package'] },
  eslint.configs.recommended,
  {
    files: ['**/*.ts'],
    extends: [
      tseslint.configs.strictTypeChecked,
      tseslint.configs.stylisticTypeChecked,
    ],
    languageOptions: { parserOptions: { projectService: true } },
    rules: {
      '@typescript-eslint/explicit-function-return-type': [
        'error',
        { allowExpressions: true },
      ],
      '@typescript-eslint/restrict-template-expressions': [
        'error',
        { allowNumber: true },
      ],
      'lines-between-class-members': 'error',
      'max-classes-per-file': ['error', 1],
      'max-lines': ['warn', { max: 300, skipBlankLines: true }],
      'no-await-in-loop': 'error',
      'no-console': 'error',
      'no-restricted-syntax': ['error', TYPE_DECLARATION, ENUM_DECLARATION],
    },
  },
  {
    files: ['**/*.type.ts'],
    rules: { 'no-restricted-syntax': ['error', ENUM_DECLARATION] },
  },
  {
    // The browser gets everything outside `server`.
    files: ['src/**/*.ts'],
    ignores: ['src/server/**', 'src/server.ts'],
    rules: {
      'no-restricted-imports': [
        'error',
        { patterns: ['node:*', '**/server/**', '**/server.js'] },
      ],
    },
  },
  {
    files: ['src/**/*.ts'],
    ignores: ['src/index.ts', 'src/server*.ts'],
    plugins: { 'check-file': checkFile },
    rules: {
      'check-file/filename-naming-convention': [
        'error',
        { 'src/**/*.ts': `${KEBAB_CASE}.@(${KINDS.join('|')})?(.spec)` },
      ],
      'check-file/folder-naming-convention': [
        'error',
        { 'src/**/': 'KEBAB_CASE' },
      ],
      'check-file/folder-match-with-fex': [
        'error',
        {
          '*.constant.ts': '**/constants/',
          '*.error.ts': '**/errors/',
          '*.service.ts': '**/services/',
          '*.type.ts': '**/{types,generated}/',
          '*.utility.ts': '**/utilities/',
        },
      ],
    },
  },
  prettier,
);
