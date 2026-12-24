import { skipToken, useQuery } from '@tanstack/react-query';
import type { UseQueryResult } from '@tanstack/react-query';
import type { GetPreviewUrl } from '../types/get-preview-url.type.js';

/** Loads a signed URL that shows a file. It is gone with the preview. */
export function usePreviewUrl(
  fileId: string,
  getUrl: GetPreviewUrl,
  canPreview: boolean,
): UseQueryResult<string> {
  return useQuery({
    queryKey: ['preview-url', fileId],
    queryFn: canPreview ? ({ signal }) => getUrl(fileId, signal) : skipToken,
    gcTime: 0,
    // A new URL would start a video from the beginning.
    staleTime: Infinity,
  });
}
