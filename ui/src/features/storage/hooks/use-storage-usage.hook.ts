import { useQuery } from '@tanstack/react-query';
import type { UseQueryResult } from '@tanstack/react-query';
import type { Schemas } from '../../../api/types/api-client.type.js';
import { getData } from '../../../api/utilities/get-data.utility.js';
import { useFilegrove } from '../../../common/hooks/use-filegrove.hook.js';
import { STORAGE_USAGE_KEY } from '../constants/storage-usage-key.constant.js';

export function useStorageUsage(): UseQueryResult<
  Schemas['StorageUsageResponseDto']
> {
  const { api } = useFilegrove();

  return useQuery({
    queryKey: STORAGE_USAGE_KEY,
    queryFn: async ({ signal }) =>
      getData(await api.GET('/v1/storage/usage', { signal })),
  });
}
