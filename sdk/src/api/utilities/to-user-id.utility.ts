/**
 * `undefined` or `[object Object]` would work as an id, and everyone who gets
 * it by mistake would share one drive.
 */
export function toUserId(id: unknown): string {
  if (Number.isSafeInteger(id)) {
    return String(id);
  }

  if (typeof id !== 'string' || id === '') {
    throw new TypeError(
      'The id of a user must be a string that is not empty, or a whole number',
    );
  }

  return id;
}
