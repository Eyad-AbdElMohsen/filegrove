import { describe, expect, it } from 'vitest';
import { getHomeSection } from './get-home-section.utility.js';

describe('getHomeSection', () => {
  it.each([
    [{ isInOwnDrive: true, isInTrash: false }, 'myFiles'],
    [{ isInOwnDrive: false, isInTrash: false }, 'sharedWithMe'],
    [{ isInOwnDrive: true, isInTrash: true }, 'trash'],
    [{ isInOwnDrive: false, isInTrash: true }, 'trash'],
  ])('finds the section of %o', (node, section) => {
    expect(getHomeSection(node)).toBe(section);
  });
});
