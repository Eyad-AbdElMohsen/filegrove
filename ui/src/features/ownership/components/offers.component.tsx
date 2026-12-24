import { useId, useState } from 'react';
import type { ReactElement } from 'react';
import type { Schemas } from '../../../api/types/api-client.type.js';
import { ShowMoreButton } from '../../../common/components/show-more-button.component.js';
import { ErrorText } from '../../../common/components/error-text.component.js';
import { useFilegrove } from '../../../common/hooks/use-filegrove.hook.js';
import { useAnswerOffer } from '../hooks/use-answer-offer.hook.js';
import { useOffers } from '../hooks/use-offers.hook.js';
import type { OfferAnswer } from '../types/offer-answer.type.js';
import type { OfferDirection } from '../types/offer-direction.type.js';
import { AcceptDialog } from './accept-dialog.component.js';
import { OfferRow } from './offer-row.component.js';
import styles from './offers.module.css';

/** Offers without an answer. Shows nothing when there are none. */
export function Offers({
  direction,
}: {
  direction: OfferDirection;
}): ReactElement | null {
  const { messages } = useFilegrove();
  const headingId = useId();
  const list = useOffers(direction);
  const answerOffer = useAnswerOffer();
  const [acceptedOffer, setAcceptedOffer] =
    useState<Schemas['InvitationResponseDto']>();
  const offers = list.data ?? [];
  // The list of items already explains a refresh that fails. Only offers that
  // may be hidden by a failure need a word here.
  const loadError = offers.length > 0 || !list.data ? list.error : null;
  const error = answerOffer.error ?? loadError;

  function answer(offerAnswer: OfferAnswer): void {
    if (offerAnswer.answer === 'accept') {
      setAcceptedOffer(offers.find(({ id }) => id === offerAnswer.offerId));
      return;
    }

    // Disabling the buttons meanwhile would lose the focus.
    if (!answerOffer.isPending) {
      answerOffer.mutate(offerAnswer);
    }
  }

  if (offers.length === 0 && !acceptedOffer && !error && !list.hasNextPage) {
    return null;
  }

  return (
    <section aria-labelledby={headingId} className={styles.offers}>
      <h3 className={styles.heading} id={headingId}>
        {messages.offers[direction]}
      </h3>
      {offers.length > 0 && (
        <p className={styles.note}>{messages.offerNotes[direction]}</p>
      )}
      <ErrorText error={error} />
      <ul className={styles.list}>
        {offers.map((offer) => (
          <OfferRow
            direction={direction}
            key={offer.id}
            offer={offer}
            onAnswer={answer}
          />
        ))}
      </ul>
      {list.hasNextPage && <ShowMoreButton list={list} />}
      {acceptedOffer && (
        <AcceptDialog
          offer={acceptedOffer}
          onClose={() => {
            setAcceptedOffer(undefined);
          }}
        />
      )}
    </section>
  );
}
