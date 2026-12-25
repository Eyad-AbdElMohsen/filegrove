import { describe, expect, it } from 'vitest';
import type { FilegroveLocation } from '../../types/filegrove-location.type.js';
import { parseLocation } from './parse-location.utility.js';
import { setLocation } from './set-location.utility.js';

describe('setLocation', () => {
  it.each<FilegroveLocation>([
    { section: 'myFiles' },
    { section: 'sharedWithMe', folderId: 'folder-1' },
    { section: 'recent', search: 'plan & budget' },
  ])('keeps %o for parseLocation', (location) => {
    const address = setLocation(new URLSearchParams(), location).toString();

    expect(parseLocation(new URLSearchParams(address))).toEqual(location);
  });

  it('keeps the parameters of the app, and takes away the old place', () => {
    const parameters = new URLSearchParams(
      'tab=files&section=recent&folderId=folder-1&search=plan',
    );

    expect(setLocation(parameters, { section: 'trash' }).toString()).toBe(
      'tab=files&section=trash',
    );
    expect(parameters.get('folderId')).toBe('folder-1');
  });
});

describe('parseLocation', () => {
  it.each(['', 'section=', 'section=toString', 'section=other'])(
    'starts in the own files for %o',
    (address) => {
      expect(parseLocation(new URLSearchParams(address))).toEqual({
        section: 'myFiles',
      });
    },
  );
});
