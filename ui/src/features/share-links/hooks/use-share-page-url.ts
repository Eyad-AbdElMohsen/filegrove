import { useFilegrove } from '../../../shared/hooks/use-filegrove.js';
import { useSession } from '../../../shared/hooks/use-session.js';

/** The page that shows links: the one of the app, or else the one of core. */
export function useSharePageUrl(): string | undefined {
  const { sharePageUrl } = useFilegrove();
  const { data: session } = useSession();

  return sharePageUrl ?? (session && `${session.apiUrl}/shared`);
}
