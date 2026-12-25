import { useFilegrove } from '../../../common/hooks/use-filegrove.hook.js';
import { useSession } from '../../drive/hooks/use-session.hook.js';

/** The page that shows links: the one of the app, or else the one of core. */
export function useSharePageUrl(): string | undefined {
  const { sharePageUrl } = useFilegrove();
  const { data: session } = useSession();

  return sharePageUrl ?? (session && `${session.apiUrl}/shared`);
}
