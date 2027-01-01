// The lint rules of this package. Most of them check a rule of RULES.md, so when
// lint fails, that file explains why the rule exists.

import eslint from '@eslint/js';
import prettier from 'eslint-config-prettier';
import checkFile from 'eslint-plugin-check-file';
import reactHooks from 'eslint-plugin-react-hooks';
import tseslint from 'typescript-eslint';

const KEBAB_CASE = '+([a-z0-9])*(-+([a-z0-9]))';
const SPECS = ['**/*.spec.{ts,tsx}', '**/*.e2e-spec.ts'];

const ENUM_DECLARATION = {
  selector: 'TSEnumDeclaration',
  message: 'Use a union of strings, like the generated API types do.',
};

// RULES.md §3 to §6: the syntax we do not use anywhere.
const BANNED_SYNTAX = [
  {
    selector: 'ExportAllDeclaration',
    message:
      'List exports by name, so readers see what a file offers (RULES.md §3).',
  },
  {
    selector: "CallExpression[callee.property.name='reduce']",
    message: 'Use for...of, map or filter instead of reduce (RULES.md §5).',
  },
  {
    selector:
      "TSAsExpression[expression.type='TSAsExpression'][expression.typeAnnotation.type='TSUnknownKeyword']",
    message:
      '`as unknown as` hides a type problem. Fix the types (RULES.md §6).',
  },
  ENUM_DECLARATION,
];

// The configs of tools have to export a default.
const NO_DEFAULT_EXPORT = {
  selector: 'ExportDefaultDeclaration',
  message:
    'Use a named export, so the name is the same everywhere (RULES.md §3).',
};

const BANNED_JSX = [
  { selector: 'JSXElement', message: 'Only ui/ renders (RULES.md §2).' },
  { selector: 'JSXFragment', message: 'Only ui/ renders (RULES.md §2).' },
];

// RULES.md §2: from a layer, '../../uploads/index.js' is allowed and
// '../../uploads/hooks/x.js' is not. '../../../shared/x.js' is fine.
const INSIDE_OF_FEATURE = {
  regex: '^\\.\\./\\.\\./(?!\\.\\.|[^/]+/index\\.js$)',
  message: 'Import another feature only through its index.ts (RULES.md §2).',
};

// The same for the files of a feature that stand one folder higher.
const INSIDE_OF_FEATURE_FROM_ROOT = {
  regex: '^\\.\\./(?!\\.\\.|[^/]+/index\\.js$)',
  message: 'Import another feature only through its index.ts (RULES.md §2).',
};

const LAYER_FROM_DATA_FILE = {
  regex: '^\\./(ui|hooks|services|utils)/|/shared/(ui|hooks|services|utils)/',
  message: 'constants.ts and types.ts do not use a layer (RULES.md §2).',
};

const FEATURE_FROM_SHARED = {
  regex: '^(\\.\\./)+features/',
  message: 'shared/ does not know the features (RULES.md §1).',
};

const REACT = ['react', 'react-dom', 'react-aria', 'react-aria-components'];
const QUERY = '@tanstack/react-query';

const DATA_HOOKS = {
  regex: `^${QUERY}$`,
  importNamePattern: '^use',
  message: 'Components get data from hooks (RULES.md §2).',
};

// RULES.md §2: what each layer must not import, and whether it renders.
const LAYERS = {
  // It may use the types and the provider of the query library, not its hooks.
  ui: { bannedLayers: ['services'], bannedPackages: [], canRender: true },
  hooks: { bannedLayers: ['ui'], bannedPackages: [], canRender: false },
  services: {
    bannedLayers: ['ui', 'hooks'],
    bannedPackages: [...REACT, QUERY],
    canRender: false,
  },
  utils: {
    bannedLayers: ['ui', 'hooks', 'services'],
    bannedPackages: [...REACT, QUERY],
    canRender: false,
  },
};

/** The rules for one layer, in the features and in shared. */
function createLayerConfigs(name, { bannedLayers, bannedPackages, canRender }) {
  const patterns = [
    {
      // The layer of the feature ('../services/x.js') and the one of shared.
      regex: `^(\\.\\./|(\\.\\./)+shared/)(${bannedLayers.join('|')})/`,
      message: `${name}/ does not import ${bannedLayers.join(' or ')}/ (RULES.md §2).`,
    },
    ...bannedPackages.map((packageName) => ({
      regex: `^${packageName}(/|$)`,
      message: `${name}/ does not use ${packageName} (RULES.md §2).`,
      // A type is gone after the build, so it ties nothing together.
      allowTypeImports: true,
    })),
  ];
  if (name === 'ui') {
    patterns.push(DATA_HOOKS);
  }

  const syntax = [
    ...BANNED_SYNTAX,
    NO_DEFAULT_EXPORT,
    ...(canRender ? [] : BANNED_JSX),
  ];

  return [
    { files: `src/features/*/${name}/**`, origin: INSIDE_OF_FEATURE },
    { files: `src/shared/${name}/**`, origin: FEATURE_FROM_SHARED },
  ].map(({ files, origin }) => ({
    files: [files],
    ignores: SPECS,
    rules: {
      '@typescript-eslint/no-restricted-imports': [
        'error',
        { patterns: [...patterns, origin] },
      ],
      'no-restricted-syntax': ['error', ...syntax],
    },
  }));
}

// RULES.md §4, §5 and §10: size, simplicity and spacing.
const SIMPLICITY_RULES = {
  'max-lines': [
    'error',
    { max: 150, skipBlankLines: true, skipComments: true },
  ],
  'max-lines-per-function': [
    'error',
    { max: 50, skipBlankLines: true, skipComments: true },
  ],
  'max-params': ['error', 3],
  'max-depth': ['error', 3],
  'max-nested-callbacks': ['error', 3],
  // A switch counts once, because its cases read like one list.
  complexity: ['error', { max: 8, variant: 'modified' }],
  'no-nested-ternary': 'error',
  'no-else-return': 'error',
  'no-param-reassign': 'error',
  eqeqeq: ['error', 'always'],
  curly: ['error', 'all'],
  'padding-line-between-statements': [
    'error',
    { blankLine: 'always', prev: '*', next: 'return' },
    { blankLine: 'always', prev: ['const', 'let'], next: '*' },
    { blankLine: 'any', prev: ['const', 'let'], next: ['const', 'let'] },
    { blankLine: 'always', prev: '*', next: 'block-like' },
    { blankLine: 'always', prev: 'block-like', next: '*' },
    { blankLine: 'always', prev: 'import', next: '*' },
    { blankLine: 'any', prev: 'import', next: 'import' },
  ],
};

export default tseslint.config(
  {
    ignores: [
      '**/dist',
      'dist-shared',
      'coverage',
      'test-results',
      'playwright-report',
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
      '@typescript-eslint/consistent-type-definitions': ['error', 'type'],
      '@typescript-eslint/explicit-function-return-type': [
        'error',
        { allowExpressions: true },
      ],
      'lines-between-class-members': 'error',
      'max-classes-per-file': ['error', 1],
      'no-await-in-loop': 'error',
      'no-console': 'error',
      'no-restricted-syntax': ['error', ENUM_DECLARATION],
    },
  },
  {
    files: SPECS,
    rules: { 'max-lines': ['warn', { max: 300, skipBlankLines: true }] },
  },
  {
    files: ['src/**/*.{ts,tsx}'],
    ignores: SPECS,
    plugins: { 'check-file': checkFile },
    rules: {
      ...SIMPLICITY_RULES,
      'no-restricted-syntax': ['error', ...BANNED_SYNTAX, NO_DEFAULT_EXPORT],
      'no-restricted-globals': [
        'error',
        { name: 'fetch', message: 'Every request goes through the SDK.' },
        { name: 'XMLHttpRequest', message: 'Requests go through the SDK.' },
      ],
      'check-file/filename-naming-convention': [
        'error',
        { 'src/**/*.{ts,tsx}': KEBAB_CASE },
      ],
      'check-file/folder-naming-convention': [
        'error',
        { 'src/**/': 'KEBAB_CASE' },
      ],
      'check-file/folder-match-with-fex': [
        'error',
        { 'use-*.ts': '**/hooks/' },
      ],
    },
  },
  ...Object.entries(LAYERS).flatMap(([name, layer]) =>
    createLayerConfigs(name, layer),
  ),
  {
    // RULES.md §2: these hold plain data and types, and nothing else.
    files: ['src/features/*/{constants,types}.ts'],
    rules: {
      '@typescript-eslint/no-restricted-imports': [
        'error',
        { patterns: [LAYER_FROM_DATA_FILE, INSIDE_OF_FEATURE_FROM_ROOT] },
      ],
    },
  },
  {
    files: ['src/shared/{constants,types}.ts'],
    rules: {
      '@typescript-eslint/no-restricted-imports': [
        'error',
        { patterns: [LAYER_FROM_DATA_FILE, FEATURE_FROM_SHARED] },
      ],
    },
  },
  {
    // RULES.md §2: a feature offers its own code, not that of another one.
    files: ['src/features/*/index.ts'],
    rules: {
      '@typescript-eslint/no-restricted-imports': [
        'error',
        { patterns: [INSIDE_OF_FEATURE_FROM_ROOT] },
      ],
    },
  },
  {
    // The entry for React and the one without it offer the same types.
    files: ['src/public.ts', 'src/mount.ts'],
    rules: { 'no-restricted-syntax': 'off' },
  },
  {
    // One flat list of texts. Splitting it would not make it easier to read.
    files: ['src/messages/{arabic,english,types}.ts'],
    rules: { 'max-lines': 'off' },
  },
  prettier,
  {
    // Prettier leaves the braces to us, but its config turns this rule off.
    files: ['src/**/*.{ts,tsx}'],
    rules: { curly: ['error', 'all'] },
  },
);
