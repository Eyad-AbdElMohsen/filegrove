/**
 * Creates a link to the share page of the app. Browsers do not send what is
 * after the `#`, so the logs of servers never have it.
 */
export function createLink(
  sharePageUrl: string,
  target: { node: string } | { share: string },
): string {
  const url = new URL(sharePageUrl, document.baseURI);

  url.hash = new URLSearchParams(target).toString();

  return url.href;
}
