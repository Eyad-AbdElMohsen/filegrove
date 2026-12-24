import { describe, expect, it } from 'vitest';
import { readBearerToken } from './read-bearer-token.utility.js';

describe('readBearerToken', () => {
  it.each(['Bearer abc.def', 'bearer abc.def'])('reads %j', (header) => {
    expect(readBearerToken(header)).toBe('abc.def');
  });

  it.each([undefined, '', 'Bearer', 'Bearer ', 'Basic abc', 'Bearer a b'])(
    'ignores %j',
    (header) => {
      expect(readBearerToken(header)).toBeUndefined();
    },
  );
});
