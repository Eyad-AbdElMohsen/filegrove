/** Your app does this with its own sign-in. */
export async function getToken(userName: string): Promise<string> {
  const response = await fetch(`/token/${encodeURIComponent(userName)}`, {
    method: 'POST',
  });

  if (!response.ok) {
    throw new Error('The playground could not get a token');
  }

  const { token } = (await response.json()) as { token: string };

  return token;
}
