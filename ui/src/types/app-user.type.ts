/** A person in your app. */
export interface AppUser {
  /** The id that your backend sends to core. Core has to know the person. */
  externalId: string;
  name: string;

  /** Tells people with the same name apart, such as an email address. */
  details?: string;
}
