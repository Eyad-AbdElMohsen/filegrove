import { describe, expect, it } from 'vitest';
import { getPreviewKind } from './get-preview-kind.utility.js';

describe('getPreviewKind', () => {
  it.each([
    ['image/png', 'image'],
    ['IMAGE/JPEG', 'image'],
    ['video/mp4', 'video'],
    ['audio/mpeg', 'audio'],
    ['application/pdf', 'pdf'],
    ['text/plain', 'text'],
    ['image/svg+xml', null],
    ['text/html', null],
    ['application/zip', null],
    [null, null],
  ])('shows %s as %s', (mimeType, kind) => {
    expect(getPreviewKind(mimeType)).toBe(kind);
  });
});
