import type { Messages } from '../types/messages.type.js';

export const ENGLISH: Messages = {
  driveLabel: 'Files',
  loading: 'Loading…',
  retry: 'Try again',
  signedInAs: (name) => `Signed in as ${name}`,
  networkFailed: 'No connection. Check your network and try again.',
  tokenFailed: 'You could not be signed in. Reload the page.',
  userSuspended: 'Your account is suspended.',
  somethingFailed: 'Something went wrong. Try again.',
};
