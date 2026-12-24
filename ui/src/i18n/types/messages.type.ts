export type Locale = 'en' | 'ar';

/** Every text of the user interface. */
export interface Messages {
  driveLabel: string;
  loading: string;
  retry: string;
  signedInAs: (name: string) => string;
  networkFailed: string;
  tokenFailed: string;
  userSuspended: string;
  somethingFailed: string;
}
