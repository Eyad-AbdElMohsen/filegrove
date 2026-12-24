/** Splits a comma-separated setting. Leaves other values for validation. */
export function splitList(value: unknown): unknown {
  if (typeof value !== 'string') {
    return value;
  }

  return value
    .split(',')
    .map((item) => item.trim())
    .filter((item) => item !== '');
}
