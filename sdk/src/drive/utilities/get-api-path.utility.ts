/** The part after the address of core. The token must not go anywhere else. */
export function getApiPath(url: string, apiUrl: string): string {
  const { origin, pathname, search } = new URL(url);
  const api = new URL(apiUrl);
  const basePath = api.pathname.replace(/\/$/, '');

  if (origin !== api.origin || !pathname.startsWith(`${basePath}/v1/`)) {
    throw new TypeError(`${origin}${pathname} is not an address of Filegrove`);
  }

  return `${pathname.slice(basePath.length)}${search}`;
}
