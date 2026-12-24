/** Asks the playground, which has the API key. */
export async function getToken(userName: string): Promise<string> {
  const response = await fetch(`http://localhost:5173/token/${userName}`, {
    method: 'POST',
  });
  const { token } = (await response.json()) as { token: string };

  return token;
}
