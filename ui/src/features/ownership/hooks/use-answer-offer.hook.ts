import type { UseMutationResult } from '@tanstack/react-query';
import { useNodeChange } from '../../drive/hooks/use-node-change.hook.js';
import type { OfferAnswer } from '../types/offer-answer.type.js';

export function useAnswerOffer(): UseMutationResult<
  unknown,
  Error,
  OfferAnswer
> {
  return useNodeChange((api, { answer, offerId }) => {
    const request = { params: { path: { invitationId: offerId } } };

    switch (answer) {
      case 'accept':
        return api.POST(
          '/v1/ownership-invitations/{invitationId}/accept',
          request,
        );

      case 'cancel':
        return api.POST(
          '/v1/ownership-invitations/{invitationId}/cancel',
          request,
        );

      case 'decline':
        return api.POST(
          '/v1/ownership-invitations/{invitationId}/decline',
          request,
        );
    }
  });
}
