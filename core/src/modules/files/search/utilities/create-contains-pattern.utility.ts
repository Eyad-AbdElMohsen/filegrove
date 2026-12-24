/** Builds a LIKE pattern that finds the text itself, also `%` and `_`. */
export function createContainsPattern(text: string): string {
  return `%${text.replace(/[\\%_]/g, '\\$&')}%`;
}
