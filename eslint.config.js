import eslint from '@eslint/js';
import prettier from 'eslint-config-prettier';
import checkFile from 'eslint-plugin-check-file';
import globals from 'globals';
import tseslint from 'typescript-eslint';

const KINDS = [
  'config',
  'constant',
  'controller',
  'decorator',
  'dto',
  'entity',
  'enum',
  'exception',
  'filter',
  'guard',
  'job',
  'migration',
  'module',
  'provider',
  'query',
  'script',
  'service',
  'type',
  'utility',
];

const KEBAB_CASE = '+([a-z0-9])*(-+([a-z0-9]))';

const TYPE_DECLARATION = {
  selector: 'TSInterfaceDeclaration, TSTypeAliasDeclaration',
  message: 'Declare types in a .type.ts file.',
};

const ENUM_DECLARATION = {
  selector: 'TSEnumDeclaration',
  message: 'Declare enums in a .enum.ts file.',
};

export default tseslint.config(
  { ignores: ['dist', 'coverage'] },
  eslint.configs.recommended,
  {
    files: ['demo/**/*.js'],
    languageOptions: { globals: { ...globals.browser, ...globals.node } },
  },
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
      // Nest modules are empty classes with a decorator.
      '@typescript-eslint/no-extraneous-class': [
        'error',
        { allowWithDecorator: true },
      ],
      // Nest declares its options as classes and expects plain objects.
      '@typescript-eslint/no-unsafe-class-instance-assignment': 'off',
      'lines-between-class-members': 'error',
      'max-classes-per-file': ['error', 1],
      'max-lines': ['warn', { max: 300, skipBlankLines: true }],
      'no-await-in-loop': 'error',
      'no-restricted-syntax': ['error', TYPE_DECLARATION, ENUM_DECLARATION],
    },
  },
  {
    files: ['**/*.type.ts'],
    rules: { 'no-restricted-syntax': ['error', ENUM_DECLARATION] },
  },
  {
    files: ['**/*.enum.ts'],
    rules: { 'no-restricted-syntax': ['error', TYPE_DECLARATION] },
  },
  {
    files: ['src/**/*.controller.ts'],
    rules: {
      '@typescript-eslint/no-restricted-imports': [
        'error',
        {
          paths: ['typeorm', '@nestjs/typeorm'],
          patterns: [
            {
              group: ['**/*.query.js'],
              message: 'Controllers call services only.',
            },
            {
              group: ['**/*.entity.js'],
              allowTypeImports: true,
              message: 'Controllers use entities as types only.',
            },
          ],
        },
      ],
    },
  },
  {
    files: ['src/**/*.query.ts'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            {
              group: ['**/*.service.js', '**/*.controller.js'],
              message: 'Queries never depend on the layers above them.',
            },
          ],
        },
      ],
    },
  },
  {
    files: ['src/**/*.service.ts'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            {
              group: ['**/*.controller.js'],
              message: 'Services never depend on controllers.',
            },
          ],
        },
      ],
    },
  },
  {
    files: ['src/**/*.ts'],
    ignores: ['src/main.ts'],
    plugins: { 'check-file': checkFile },
    rules: {
      'check-file/filename-naming-convention': [
        'error',
        {
          'src/**/*.ts': `${KEBAB_CASE}.@(${KINDS.join('|')})?(.spec)`,
        },
      ],
      'check-file/folder-naming-convention': [
        'error',
        { 'src/**/': 'KEBAB_CASE' },
      ],
    },
  },
  {
    files: ['test/**/*.ts'],
    plugins: { 'check-file': checkFile },
    rules: {
      'check-file/filename-naming-convention': [
        'error',
        {
          'test/**/*.ts': `${KEBAB_CASE}.@(constant|controller|dto|e2e-spec|setup|type|utility)`,
        },
      ],
    },
  },
  {
    files: ['src/{common,modules}/**/*.ts'],
    plugins: { 'check-file': checkFile },
    rules: {
      'check-file/folder-match-with-fex': [
        'error',
        {
          '*.constant.ts': '**/constants/',
          '*.controller.ts': '**/controllers/',
          '*.decorator.ts': '**/decorators/',
          '*.dto.ts': '**/dtos/',
          '*.entity.ts': '**/entities/',
          '*.enum.ts': '**/enums/',
          '*.exception.ts': '**/exceptions/',
          '*.filter.ts': '**/filters/',
          '*.guard.ts': '**/guards/',
          '*.job.ts': '**/jobs/',
          '*.module.ts': 'src/modules/{*,files/*}/',
          '*.provider.ts': '**/providers/',
          '*.query.ts': '**/queries/',
          '*.service.ts': '**/services/',
          '*.type.ts': '**/types/',
          '*.utility.ts': '**/utilities/',
          '*.utility.spec.ts': '**/utilities/',
          '*.service.spec.ts': '**/services/',
        },
      ],
    },
  },
  prettier,
);
