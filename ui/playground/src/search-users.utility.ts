import type { AppUser } from '../../src/public.js';

/** Asks the backend of the app, which knows its people. */
export async function searchUsers(
  query: string,
  signal: AbortSignal,
): Promise<AppUser[]> {
  const response = await fetch(`/people/${encodeURIComponent(query)}`, {
    signal,
  });

  if (!response.ok) {
    throw new Error('The app did not answer');
  }

  return (await response.json()) as AppUser[];
}
