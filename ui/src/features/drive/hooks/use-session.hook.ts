import type { DriveSession } from '@filegrove/sdk';
import { useQuery } from '@tanstack/react-query';
import type { UseQueryResult } from '@tanstack/react-query';
import { useDrive } from '../../../connection/hooks/use-drive.hook.js';
import { DRIVE_QUERY_KEYS } from '../constants/drive-query-keys.constant.js';

/**
 * Asks the backend of the app who is signed in, also when the user comes back to
 * the page. Someone else may have signed in meanwhile, and gets a new drive.
 */
export function useSession(): UseQueryResult<Omit<DriveSession, 'token'>> {
  const drive = useDrive();

  return useQuery({
    queryKey: DRIVE_QUERY_KEYS.session,
    queryFn: async () => {
      const { apiUrl, canSearchUsers, userId } = await drive.getSession({
        refresh: true,
      });

      return { apiUrl, canSearchUsers, userId };
    },
    refetchOnWindowFocus: 'always',
  });
}
