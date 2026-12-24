/** The recipient accepts or declines, and the sender cancels. */
export interface OfferAnswer {
  answer: 'accept' | 'cancel' | 'decline';
  offerId: string;
}
