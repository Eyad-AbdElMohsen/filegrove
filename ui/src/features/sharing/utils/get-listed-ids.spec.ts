import type { Member } from '@filegrove/sdk';
import { expect, test } from 'vitest';
import { getListedIds } from './get-listed-ids.js';

const MEMBER: Member = {
  userId: 'mona',
  name: 'Mona',
  role: 'viewer',
  sourceNodeId: 'folder',
};

test('lists people with a role on the item itself', () => {
  expect(getListedIds([MEMBER], 'folder')).toEqual(['mona']);
});

test('leaves out people whose role comes from a folder above', () => {
  expect(getListedIds([MEMBER], 'file')).toEqual([]);
});

test('always lists the owner', () => {
  expect(getListedIds([{ ...MEMBER, role: 'owner' }], 'file')).toEqual([
    'mona',
  ]);
});
