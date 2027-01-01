import type { PublicNode } from '@filegrove/sdk';

/** Asks core for a signed URL that shows a file. */
export type GetPreviewUrl = (
  fileId: string,
  signal: AbortSignal,
) => Promise<string>;

/** The files to go through, as they were when the user opened one. */
export type OpenPreview = {
  files: PreviewFile[];
  firstFileId: string;
};

/** A file of a user or of a visitor. */
export type PreviewFile = Pick<PublicNode, 'id' | 'mimeType' | 'name'>;

/** The ways to show a file. */
export type PreviewKind = 'image' | 'video' | 'audio' | 'pdf' | 'text';
