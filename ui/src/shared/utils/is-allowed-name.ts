const PATH_SYNTAX = /[/\\]|^\.{1,2}$/;

/** Core refuses names that would mean something else in the path of a zip. */
export function isAllowedName(name: string): boolean {
  return !PATH_SYNTAX.test(name);
}
