import eslint from '@eslint/js';
import prettier from 'eslint-config-prettier';
import checkFile from 'eslint-plugin-check-file';
import reactHooks from 'eslint-plugin-react-hooks';
import tseslint from 'typescript-eslint';

const KINDS = [
  'constant',
  'context',
  'error',
  'hook',
  'layout',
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
  message: 'Use a union of strings, like the generated API types do.',
};

const REACT_PACKAGES = [
  'react',
  'react-dom',
  'react-aria',
  'react-aria-components',
  '@tanstack/react-query',
];

export default tseslint.config(
  {
    ignores: [
      '**/dist',
      'dist-shared',
      'coverage',
      'test-results',
      'playwright-report',
      'src/api/generated',
      'test/host/src',
    ],
  },
  eslint.configs.recommended,
  {
    files: ['**/*.{ts,tsx}'],
    extends: [
      tseslint.configs.strictTypeChecked,
      tseslint.configs.stylisticTypeChecked,
      reactHooks.configs.flat.recommended,
    ],
    languageOptions: { parserOptions: { projectService: true } },
    rules: {
      '@typescript-eslint/explicit-function-return-type': [
        'error',
        { allowExpressions: true },
      ],
      'lines-between-class-members': 'error',
      'max-classes-per-file': ['error', 1],
      'max-lines': ['warn', { max: 200, skipBlankLines: true }],
      'no-await-in-loop': 'error',
      'no-console': 'error',
      'no-restricted-syntax': ['error', TYPE_DECLARATION, ENUM_DECLARATION],
    },
  },
  {
    files: ['**/*.type.ts', '**/*.d.ts'],
    rules: { 'no-restricted-syntax': ['error', ENUM_DECLARATION] },
  },
  {
    files: ['**/*.spec.{ts,tsx}', '**/*.e2e-spec.ts'],
    rules: { 'max-lines': ['warn', { max: 300, skipBlankLines: true }] },
  },
  {
    // One flat list of texts. Splitting it would not make it easier to read.
    files: [
      'src/i18n/constants/*.constant.ts',
      'src/i18n/types/messages.type.ts',
    ],
    rules: { 'max-lines': 'off' },
  },
  {
    files: ['src/**/*.component.tsx'],
    rules: {
      'no-restricted-globals': [
        'error',
        { name: 'fetch', message: 'Components get data from hooks.' },
        { name: 'XMLHttpRequest', message: 'Components get data from hooks.' },
      ],
      '@typescript-eslint/no-restricted-imports': [
        'error',
        {
          paths: [
            {
              name: '@tanstack/react-query',
              importNames: ['useQuery', 'useInfiniteQuery', 'useMutation'],
              message: 'Components get data from hooks.',
            },
          ],
          patterns: [
            {
              group: ['**/api/services/*'],
              allowTypeImports: true,
              message: 'Components get data from hooks.',
            },
          ],
        },
      ],
    },
  },
  {
    files: ['src/**/*.{service,utility,constant,error}.ts'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          paths: REACT_PACKAGES.map((name) => ({
            name,
            message: 'Only components, hooks and contexts know about React.',
          })),
        },
      ],
    },
  },
  {
    files: ['src/**/*.{ts,tsx}'],
    ignores: ['src/mount.ts', 'src/public.ts'],
    plugins: { 'check-file': checkFile },
    rules: {
      'check-file/filename-naming-convention': [
        'error',
        {
          'src/**/*.ts': `${KEBAB_CASE}.@(${KINDS.join('|')})?(.spec)`,
          'src/**/*.tsx': `${KEBAB_CASE}.@(component|hook)?(.spec)`,
        },
      ],
      'check-file/folder-naming-convention': [
        'error',
        { 'src/**/': 'KEBAB_CASE' },
      ],
      'check-file/folder-match-with-fex': [
        'error',
        {
          '!(filegrove|filegrove-shared).component.tsx': '**/components/',
          '*.constant.ts': '**/constants/',
          '*.context.ts': '**/contexts/',
          '*.error.ts': '**/errors/',
          '*.hook.ts': '**/hooks/',
          '*.layout.ts': '**/layouts/',
          '*.service.ts': '**/services/',
          '*.type.ts': '**/{types,generated}/',
          '*.utility.ts': '**/utilities/',
        },
      ],
    },
  },
  prettier,
);
