import type { ReactElement } from 'react';
import { useFilegrove } from '../../../common/hooks/use-filegrove.hook.js';
import { useOffers } from '../hooks/use-offers.hook.js';
import styles from './offer-mark.module.css';

/** A dot beside the section where an offer waits for the user. */
export function OfferMark(): ReactElement | null {
  const { messages } = useFilegrove();
  const { data: offers } = useOffers('received');

  return offers && offers.length > 0 ? (
    <span
      aria-label={messages.offers.received}
      className={styles.mark}
      role="img"
    />
  ) : null;
}
