/** Asks core for a signed URL that shows a file. */
export type GetPreviewUrl = (
  fileId: string,
  signal: AbortSignal,
) => Promise<string>;
