import { useDrive } from '../../../connection/hooks/use-drive.hook.js';
import { useRefreshRecent } from '../../drive/hooks/use-refresh-recent.hook.js';
import type { GetPreviewUrl } from '../types/get-preview-url.type.js';

/** For files that the user can open. Visitors have another way. */
export function useUserPreviewUrl(): GetPreviewUrl {
  const drive = useDrive();
  const refreshRecent = useRefreshRecent();

  return async (fileId, signal) => {
    const { url } = await drive.files.getUrl(fileId, {
      disposition: 'inline',
      signal,
    });
    refreshRecent();

    return url;
  };
}
