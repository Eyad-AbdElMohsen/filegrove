import type { UseMutationResult } from '@tanstack/react-query';
import { useNodeChange } from '../../items/index.js';
import type { OfferAnswer } from '../types.js';

export function useAnswerOffer(): UseMutationResult<
  unknown,
  Error,
  OfferAnswer
> {
  return useNodeChange((drive, { answer, offerId }: OfferAnswer) =>
    drive.invitations[answer](offerId),
  );
}
