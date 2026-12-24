import { describe, expect, it } from 'vitest';
import {
  createFile,
  createFolder,
} from '../../../../test/mocks/create-node.js';
import { getNodeActions } from './get-node-actions.utility.js';

const VIEWER = { role: 'viewer', ownRole: 'viewer', canMove: false } as const;

describe('getNodeActions', () => {
  it.each([
    [
      'a folder',
      createFolder(),
      ['open', 'download', 'star', 'rename', 'move', 'group'],
    ],
    [
      'a file',
      createFile(),
      ['open', 'download', 'star', 'rename', 'replace', 'move', 'group'],
    ],
    [
      'a starred file',
      createFile({ isStarred: true }),
      ['open', 'download', 'unstar', 'rename', 'replace', 'move', 'group'],
    ],
    ['a file to view', createFile(VIEWER), ['open', 'download', 'star']],
    [
      'a folder to edit by link',
      createFolder({ role: 'editor', ownRole: null, canMove: false }),
      ['open', 'download', 'rename'],
    ],
    [
      'an own file in a hidden folder of others',
      createFile({ isInOwnDrive: false }),
      ['open', 'download', 'star', 'rename', 'replace', 'move'],
    ],
    [
      'an own folder in trash',
      createFolder({ isInTrash: true, canMove: false }),
      ['open'],
    ],
    [
      'a starred file in trash',
      createFile({ isInTrash: true, isStarred: true, canMove: false }),
      [],
    ],
  ])('allows for %s what core allows', (_, node, actions) => {
    expect(getNodeActions([node])).toEqual(actions);
  });

  it.each([
    [
      'one folder',
      [createFile(), createFolder()],
      ['download', 'move', 'group'],
    ],
    [
      'different folders',
      [createFile({ parentId: 'a' }), createFile({ parentId: 'b' })],
      ['download', 'move'],
    ],
    [
      'different drives',
      [createFile(), createFile({ isInOwnDrive: false })],
      ['download'],
    ],
    ['too many files', Array.from({ length: 1001 }, () => createFile()), []],
    [
      'a file in trash',
      [createFile(), createFile({ isInTrash: true, canMove: false })],
      [],
    ],
    ['a file that must stay', [createFile(), createFile(VIEWER)], ['download']],
  ])('finds what works for many items: %s', (_, nodes, actions) => {
    expect(getNodeActions(nodes)).toEqual(actions);
  });
});
