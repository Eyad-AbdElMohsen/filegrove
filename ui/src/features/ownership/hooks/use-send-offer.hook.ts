import type { UseMutationResult } from '@tanstack/react-query';
import type { Schemas } from '../../../api/types/api-client.type.js';
import { useNodeChange } from '../../drive/hooks/use-node-change.hook.js';

/** Offers an item to someone, who becomes an editor at once. */
export function useSendOffer(): UseMutationResult<
  unknown,
  Error,
  Schemas['SendInvitationDto']
> {
  return useNodeChange((api, body) =>
    api.POST('/v1/ownership-invitations', { body }),
  );
}
