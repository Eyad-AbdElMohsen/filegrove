import { expect, test } from 'vitest';
import { ENGLISH } from '../../../messages/english.js';
import { getPathTitle } from './get-path-title.js';

test('names the section', () => {
  expect(getPathTitle({ section: 'recent' }, undefined, ENGLISH)).toBe(
    ENGLISH.recent,
  );
});

test('names the folder, once its name is known', () => {
  const location = { section: 'myFiles', folderId: 'trips' } as const;

  expect(getPathTitle(location, 'Trips', ENGLISH)).toBe('Trips');
  expect(getPathTitle(location, undefined, ENGLISH)).toBe(ENGLISH.folder);
});

test('names the search, also inside a folder', () => {
  const location = {
    section: 'myFiles',
    folderId: 'trips',
    search: 'map',
  } as const;

  expect(getPathTitle(location, 'Trips', ENGLISH)).toBe(
    ENGLISH.searchResults('map'),
  );
});
