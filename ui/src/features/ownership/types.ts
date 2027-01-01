/** The recipient accepts or declines, and the sender cancels. */
export type OfferAnswer = {
  answer: 'accept' | 'cancel' | 'decline';
  offerId: string;
};

/** Offers to the user, or from the user to others. */
export type OfferDirection = 'received' | 'sent';
