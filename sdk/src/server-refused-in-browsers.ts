// Bundlers for browsers get this file for `@filegrove/sdk/server`. It has no
// exports, so the build stops, and the name of the file says why.
throw new Error(
  '@filegrove/sdk/server uses your API key, so it is for backends only. ' +
    'In a browser, import @filegrove/sdk',
);

export {};
