import { describe, expect, it } from 'vitest';
import { getNodeKind } from './get-node-kind.js';

describe('getNodeKind', () => {
  it('goes by the ending of the name, in any case', () => {
    const file = { type: 'file' as const, mimeType: 'text/plain' };

    expect(getNodeKind({ ...file, name: 'Report.PDF' })).toBe('pdf');
    expect(getNodeKind({ ...file, name: 'main.ts' })).toBe('code');
  });

  it('goes by the MIME type when the name does not say', () => {
    const scan = { type: 'file' as const, name: 'scan' };

    expect(getNodeKind({ ...scan, mimeType: 'image/png' })).toBe('image');
  });

  it('gives any other file the default picture', () => {
    const file = { type: 'file' as const, name: 'pdf', mimeType: null };

    expect(getNodeKind(file)).toBe('other');
  });

  it('keeps a folder a folder, whatever its name', () => {
    const folder = { type: 'folder' as const, mimeType: null };

    expect(getNodeKind({ ...folder, name: 'Old.zip' })).toBe('folder');
  });
});
