/** Tells whether a type fits a pattern such as `image/png` or `image/*`. */
export function matchesMimeType(mimeType: string, pattern: string): boolean {
  const type = mimeType.toLowerCase();
  const allowed = pattern.toLowerCase();

  return allowed.endsWith('/*')
    ? type.startsWith(allowed.slice(0, -1))
    : type === allowed;
}
