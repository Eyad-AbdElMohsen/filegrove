import { skipToken, useQuery } from '@tanstack/react-query';
import { useDelayedValue } from '../../../common/hooks/use-delayed-value.hook.js';
import { useFilegrove } from '../../../common/hooks/use-filegrove.hook.js';
import type { AppUser } from '../../../types/app-user.type.js';

/** Long enough to type the next letter. */
const PAUSE_MILLISECONDS = 300;

/** Asks the app for people. */
export function useFoundUsers(text: string): {
  error: Error | null;
  /** Only for the text as it is now, so nobody else can be picked. */
  people: AppUser[] | undefined;
} {
  const { searchUsers } = useFilegrove();
  const currentQuery = text.trim();
  const query = useDelayedValue(currentQuery, PAUSE_MILLISECONDS);

  const { data, error } = useQuery({
    queryKey: ['found-users', query],
    queryFn:
      searchUsers && query
        ? ({ signal }) => searchUsers(query, signal)
        : skipToken,
    gcTime: 0,
  });

  return query === currentQuery
    ? { error, people: data }
    : { error: null, people: undefined };
}
