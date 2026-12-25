import type { FoundUser } from '@filegrove/sdk';
import { skipToken, useQuery } from '@tanstack/react-query';
import { useDelayedValue } from '../../../common/hooks/use-delayed-value.hook.js';
import { useDrive } from '../../../connection/hooks/use-drive.hook.js';

/** Long enough to type the next letter. */
const PAUSE_MILLISECONDS = 300;

/** Asks the backend of the app for people. */
export function useFoundUsers(text: string): {
  error: Error | null;
  /** Only for the text as it is now, so nobody else can be picked. */
  people: FoundUser[] | undefined;
} {
  const drive = useDrive();
  const currentQuery = text.trim();
  const query = useDelayedValue(currentQuery, PAUSE_MILLISECONDS);

  const { data, error } = useQuery({
    queryKey: ['found-users', query],
    queryFn: query
      ? ({ signal }) => drive.searchUsers(query, { signal })
      : skipToken,
    gcTime: 0,
  });

  return query === currentQuery
    ? { error, people: data }
    : { error: null, people: undefined };
}
