import type { StorageUsage } from '@filegrove/sdk';
import { useQuery } from '@tanstack/react-query';
import type { UseQueryResult } from '@tanstack/react-query';
import { useDrive } from '../../../connection/hooks/use-drive.hook.js';
import { STORAGE_USAGE_KEY } from '../constants/storage-usage-key.constant.js';

export function useStorageUsage(): UseQueryResult<StorageUsage> {
  const drive = useDrive();

  return useQuery({
    queryKey: STORAGE_USAGE_KEY,
    queryFn: ({ signal }) => drive.storage.getUsage({ signal }),
  });
}
