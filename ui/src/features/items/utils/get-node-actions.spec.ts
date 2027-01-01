import { describe, expect, it } from 'vitest';
import {
  createFile,
  createFolder,
} from '../../../../test/mocks/create-node.js';
import { getNodeActions } from './get-node-actions.js';

const VIEWER = { role: 'viewer', ownRole: 'viewer', canMove: false } as const;

describe('getNodeActions', () => {
  it.each([
    [
      'a folder',
      createFolder(),
      [
        'open',
        'details',
        'download',
        'share',
        'copyLink',
        'offer',
        'star',
        'rename',
        'move',
        'cut',
        'group',
        'trash',
      ],
    ],
    [
      'a file',
      createFile(),
      [
        'open',
        'details',
        'download',
        'share',
        'copyLink',
        'offer',
        'star',
        'rename',
        'replace',
        'move',
        'cut',
        'group',
        'trash',
      ],
    ],
    [
      'a starred file',
      createFile({ isStarred: true }),
      [
        'open',
        'details',
        'download',
        'share',
        'copyLink',
        'offer',
        'unstar',
        'rename',
        'replace',
        'move',
        'cut',
        'group',
        'trash',
      ],
    ],
    [
      'a shared file to view',
      createFile({ ...VIEWER, isInOwnDrive: false }),
      ['open', 'details', 'download', 'star', 'leave'],
    ],
    [
      'a file of someone else in the own drive',
      createFile(VIEWER),
      ['open', 'details', 'download', 'star', 'remove'],
    ],
    [
      'a folder to edit by link',
      createFolder({
        role: 'editor',
        ownRole: null,
        canMove: false,
        isInOwnDrive: false,
      }),
      ['open', 'details', 'download', 'rename'],
    ],
    [
      'an own file in a hidden folder of others',
      createFile({ isInOwnDrive: false }),
      [
        'open',
        'details',
        'download',
        'share',
        'copyLink',
        'offer',
        'star',
        'rename',
        'replace',
        'move',
        'cut',
        'trash',
      ],
    ],
    [
      'an own folder in trash',
      createFolder({
        isInTrash: true,
        canMove: false,
        trashedAt: '2026-01-05T10:00:00.000Z',
      }),
      ['open', 'restore', 'delete'],
    ],
    [
      'a file whose folder is in trash',
      createFile({ isInTrash: true, canMove: false, parentId: 'work' }),
      ['restore', 'delete'],
    ],
    [
      'a starred file in trash',
      createFile({ isInTrash: true, isStarred: true, canMove: false }),
      ['restore', 'delete'],
    ],
  ])('allows for %s what core allows', (_, node, actions) => {
    expect(getNodeActions([node])).toEqual(actions);
  });

  it.each([
    [
      'one folder',
      [createFile(), createFolder()],
      ['download', 'move', 'cut', 'group', 'trash'],
    ],
    [
      'different folders',
      [createFile({ parentId: 'a' }), createFile({ parentId: 'b' })],
      ['download', 'move', 'cut', 'trash'],
    ],
    [
      'different drives',
      [createFile(), createFile({ isInOwnDrive: false })],
      ['download', 'trash'],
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
