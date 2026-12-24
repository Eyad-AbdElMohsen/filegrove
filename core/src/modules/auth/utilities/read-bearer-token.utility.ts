const BEARER_PATTERN = /^Bearer ([^\s]+)$/i;

export function readBearerToken(
  authorization: string | undefined,
): string | undefined {
  return BEARER_PATTERN.exec(authorization ?? '')?.[1];
}
