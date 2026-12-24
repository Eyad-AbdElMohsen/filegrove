import type { PreviewKind } from '../types/preview-kind.type.js';

/** The types that core is willing to show. It leaves out what can run code. */
const KINDS: [pattern: RegExp, kind: PreviewKind][] = [
  [/^image\/(avif|bmp|gif|jpeg|png|webp)$/i, 'image'],
  [/^video\//i, 'video'],
  [/^audio\//i, 'audio'],
  [/^application\/pdf$/i, 'pdf'],
  [/^text\/plain$/i, 'text'],
];

/** Null for files that can only be downloaded. */
export function getPreviewKind(mimeType: string | null): PreviewKind | null {
  return KINDS.find(([pattern]) => pattern.test(mimeType ?? ''))?.[1] ?? null;
}
