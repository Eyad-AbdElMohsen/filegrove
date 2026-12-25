const PHYSICAL_PROPERTIES = [
  '/^(margin|padding|border)-(top|right|bottom|left)/',
  '/^(min-|max-)?(width|height)$/',
  'top',
  'bottom',
  'left',
  'right',
];

export default {
  extends: ['stylelint-config-standard', 'stylelint-config-css-modules'],
  ignoreFiles: ['**/dist/**', 'dist-shared/**', 'coverage/**'],
  rules: {
    // Class names are properties in TypeScript: styles.selectedRow.
    'selector-class-pattern': '^[a-z][a-zA-Z0-9]*$',
    // React Aria sets --trigger-width.
    'custom-property-pattern': '^((fg|_)-?[a-z][a-z0-9-]*|trigger-width)$',
    'property-disallowed-list': [
      PHYSICAL_PROPERTIES,
      {
        message:
          'Use the logical property, such as margin-inline-start, so the layout works in Arabic.',
      },
    ],
    'declaration-property-value-disallowed-list': [
      { 'text-align': ['left', 'right'], float: ['left', 'right'] },
      { message: 'Use start or end, so the layout works in Arabic.' },
    ],
    // Every selector starts from a class, so nothing reaches the host page.
    'selector-max-type': [0, { ignore: ['descendant', 'child', 'compounded'] }],
    'selector-disallowed-list': [
      '/^[^.&]/',
      {
        message: 'Start with a class, so nothing reaches the page of the app.',
      },
    ],
    'selector-max-universal': 0,
    'media-feature-name-disallowed-list': [
      ['/width/', '/height/'],
      {
        message:
          'Use @container filegrove. The drive can be a small part of the page.',
      },
    ],
    'selector-max-id': 0,
    'declaration-no-important': true,
  },
  overrides: [
    {
      files: ['playground/**/*.css', 'shared-page/**/*.css', 'test/**/*.css'],
      rules: {
        'selector-disallowed-list': null,
        'selector-max-id': null,
        'selector-max-type': null,
        'selector-max-universal': null,
      },
    },
  ],
};
