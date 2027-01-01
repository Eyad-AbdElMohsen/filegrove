import type { Invitation } from '@filegrove/sdk';
import { useState } from 'react';
import type { OfferAnswer } from '../types.js';
import { useAnswerOffer } from './use-answer-offer.js';

type OfferAnswers = {
  /** The user wants to accept it, and is asked about its items first. */
  acceptedOffer: Invitation | undefined;
  answer: (answer: OfferAnswer) => void;
  closeQuestion: () => void;
  error: Error | null;
};

/** Sends the answers of the user. Accepting needs a second step. */
export function useOfferAnswers(offers: Invitation[]): OfferAnswers {
  const answerOffer = useAnswerOffer();
  const [acceptedOffer, setAcceptedOffer] = useState<Invitation>();

  return {
    acceptedOffer,
    answer: (offerAnswer) => {
      if (offerAnswer.answer === 'accept') {
        setAcceptedOffer(offers.find(({ id }) => id === offerAnswer.offerId));

        return;
      }

      // Disabling the buttons meanwhile would lose the focus.
      if (!answerOffer.isPending) {
        answerOffer.mutate(offerAnswer);
      }
    },
    closeQuestion: () => {
      setAcceptedOffer(undefined);
    },
    error: answerOffer.error,
  };
}
