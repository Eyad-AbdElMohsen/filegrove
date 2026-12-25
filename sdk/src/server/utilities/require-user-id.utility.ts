/**
 * `undefined` or `[object Object]` would work as an id, and everyone who gets
 * it by mistake would share one drive.
 */
export function requireUserId(id: unknown): string {
  if (typeof id !== 'string' || id === '') {
    throw new TypeError(
      'The id of a user must be a string that is not empty, such as String(user.id)',
    );
  }

  return id;
}
