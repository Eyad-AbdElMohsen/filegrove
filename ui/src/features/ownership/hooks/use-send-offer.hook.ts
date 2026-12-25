import type { NewInvitation } from '@filegrove/sdk';
import type { UseMutationResult } from '@tanstack/react-query';
import { useNodeChange } from '../../drive/hooks/use-node-change.hook.js';

/** Offers an item to someone, who becomes an editor at once. */
export function useSendOffer(): UseMutationResult<
  unknown,
  Error,
  NewInvitation
> {
  return useNodeChange((drive, invitation: NewInvitation) =>
    drive.invitations.send(invitation),
  );
}
