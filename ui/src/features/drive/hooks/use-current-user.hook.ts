import { useQuery } from '@tanstack/react-query';
import type { UseQueryResult } from '@tanstack/react-query';
import type { Schemas } from '../../../api/types/api-client.type.js';
import { getData } from '../../../api/utilities/get-data.utility.js';
import { useFilegrove } from '../../../common/hooks/use-filegrove.hook.js';
import { DRIVE_QUERY_KEYS } from '../constants/drive-query-keys.constant.js';

export function useCurrentUser(): UseQueryResult<Schemas['UserResponseDto']> {
  const { api } = useFilegrove();

  return useQuery({
    queryKey: DRIVE_QUERY_KEYS.currentUser,
    queryFn: async ({ signal }) => getData(await api.GET('/v1/me', { signal })),
  });
}
