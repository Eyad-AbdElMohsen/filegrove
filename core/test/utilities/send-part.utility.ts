/** Sends bytes the way a browser does, and returns the status. */
export async function sendPart(
  url: string,
  sizeBytes: number,
): Promise<number> {
  const response = await fetch(url, {
    method: 'PUT',
    body: new Uint8Array(sizeBytes),
  });
  await response.arrayBuffer();

  return response.status;
}
