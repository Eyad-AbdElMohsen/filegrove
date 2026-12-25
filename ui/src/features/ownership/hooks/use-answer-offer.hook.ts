import type { UseMutationResult } from '@tanstack/react-query';
import { useNodeChange } from '../../drive/hooks/use-node-change.hook.js';
import type { OfferAnswer } from '../types/offer-answer.type.js';

export function useAnswerOffer(): UseMutationResult<
  unknown,
  Error,
  OfferAnswer
> {
  return useNodeChange((drive, { answer, offerId }: OfferAnswer) =>
    drive.invitations[answer](offerId),
  );
}
