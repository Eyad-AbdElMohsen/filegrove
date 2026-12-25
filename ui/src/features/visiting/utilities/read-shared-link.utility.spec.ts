import { describe, expect, it } from 'vitest';
import { readSharedLink } from './read-shared-link.utility.js';

const ID = '0198c0de-0000-7000-8000-000000000001';
const TOKEN = `${ID}.${'aB3_-'.repeat(9).slice(0, 43)}`;

describe('readSharedLink', () => {
  it('reads both kinds of links', () => {
    expect(readSharedLink(`#node=${ID}`)).toEqual({
      nodeId: ID,
    });
    expect(readSharedLink(`#share=${TOKEN}`)).toEqual({
      token: TOKEN,
    });
  });

  it.each(['', '#', '#about', '#node=plan', `#share=${TOKEN.slice(0, -1)}`])(
    'refuses %o',
    (hash) => {
      expect(readSharedLink(hash)).toBeNull();
    },
  );
});
