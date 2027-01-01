import { useId } from 'react';
import type { ReactElement } from 'react';
import { useFilegrove } from '../../../shared/hooks/use-filegrove.js';
import { ErrorText } from '../../../shared/ui/error-text.js';
import { ShowMoreButton } from '../../../shared/ui/show-more-button.js';
import { useOfferAnswers } from '../hooks/use-offer-answers.js';
import { useShownOffers } from '../hooks/use-shown-offers.js';
import type { OfferDirection } from '../types.js';
import { AcceptDialog } from './accept-dialog.js';
import { OfferRow } from './offer-row.js';
import styles from './offers.module.css';

type OffersProps = {
  direction: OfferDirection;
};

/** Offers without an answer. Shows nothing when there are none. */
export function Offers({ direction }: OffersProps): ReactElement | null {
  const { messages } = useFilegrove();
  const headingId = useId();
  const { hasOffers, list, offers, ...shown } = useShownOffers(direction);
  const { acceptedOffer, answer, closeQuestion, ...answers } =
    useOfferAnswers(offers);
  const error = answers.error ?? shown.error;

  if (!hasOffers && !acceptedOffer && !error) {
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
        <AcceptDialog offer={acceptedOffer} onClose={closeQuestion} />
      )}
    </section>
  );
}
