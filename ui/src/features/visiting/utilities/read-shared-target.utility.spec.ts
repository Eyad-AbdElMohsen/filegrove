import { describe, expect, it } from 'vitest';
import { readSharedTarget } from './read-shared-target.utility.js';

const ID = '0198c0de-0000-7000-8000-000000000001';
const TOKEN = `${ID}.${'aB3_-'.repeat(9).slice(0, 43)}`;

describe('readSharedTarget', () => {
  it('reads both kinds of links', () => {
    expect(readSharedTarget(`#node=${ID}`)).toEqual({
      kind: 'node',
      nodeId: ID,
    });
    expect(readSharedTarget(`#share=${TOKEN}`)).toEqual({
      kind: 'shareLink',
      token: TOKEN,
    });
  });

  it.each(['', '#', '#about', '#node=plan', `#share=${TOKEN.slice(0, -1)}`])(
    'refuses %o',
    (hash) => {
      expect(readSharedTarget(hash)).toBeNull();
    },
  );
});
