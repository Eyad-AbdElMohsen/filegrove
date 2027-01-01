import { expect, test } from 'vitest';
import { getAccessAbove } from './get-access-above.js';

test('is null for an item that nobody can open with a link', () => {
  const access = { role: null, effectiveRole: null, sourceNodeId: null };

  expect(getAccessAbove(access, 'file')).toBeNull();
});

test('is null when the item itself is open', () => {
  const access = {
    role: 'viewer',
    effectiveRole: 'viewer',
    sourceNodeId: 'file',
  } as const;

  expect(getAccessAbove(access, 'file')).toBeNull();
});

test('has the role of the folder above', () => {
  const access = {
    role: 'viewer',
    effectiveRole: 'editor',
    sourceNodeId: 'folder',
  } as const;

  expect(getAccessAbove(access, 'file')).toEqual({
    role: 'editor',
    sourceNodeId: 'folder',
  });
});
