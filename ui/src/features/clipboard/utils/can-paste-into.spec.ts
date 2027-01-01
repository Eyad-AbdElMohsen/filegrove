import { describe, expect, it } from 'vitest';
import {
  createFile,
  createFolder,
} from '../../../../test/mocks/create-node.js';
import { canPasteInto } from './can-paste-into.js';

const FILE = createFile({ id: 'a', parentId: 'work' });

describe('canPasteInto', () => {
  it.each([
    ['another folder', 'home', [FILE], true],
    ['the top of the drive', null, [FILE], true],
    ['the folder they are in', 'work', [FILE], false],
    ['the top when they are there', null, [createFile()], false],
    ['one of themselves', 'home', [createFolder({ id: 'home' })], false],
    ['a folder when nothing is cut', 'home', [], false],
  ])('knows about %s', (_, folderId, nodes, expected) => {
    expect(canPasteInto(folderId, nodes)).toBe(expected);
  });
});
