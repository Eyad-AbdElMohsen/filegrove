import { describe, expect, it } from 'vitest';
import {
  createFile,
  createFolder,
} from '../../../../test/mocks/create-node.js';
import { getNodeActions } from './get-node-actions.utility.js';

describe('getNodeActions', () => {
  it.each([
    ['a folder', createFolder(), ['open', 'star']],
    ['a starred folder', createFolder({ isStarred: true }), ['open', 'unstar']],
    ['a file', createFile(), ['star']],
    [
      'a file of others',
      createFile({ role: 'viewer', ownRole: 'viewer' }),
      ['star'],
    ],
    [
      'a folder open by link',
      createFolder({ role: 'editor', ownRole: null }),
      ['open'],
    ],
    ['an own folder in trash', createFolder({ isInTrash: true }), ['open']],
    [
      'a folder of others in trash',
      createFolder({ isInTrash: true, role: 'editor', ownRole: 'editor' }),
      [],
    ],
    ['a file in trash', createFile({ isInTrash: true }), []],
    [
      'a starred file without a role',
      createFile({ role: 'viewer', ownRole: null, isStarred: true }),
      ['unstar'],
    ],
  ])('allows for %s what core allows', (_, node, actions) => {
    expect(getNodeActions(node)).toEqual(actions);
  });
});
