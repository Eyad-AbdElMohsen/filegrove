/** What a link leads to, from the address of the page. */
export type SharedTarget =
  { kind: 'node'; nodeId: string } | { kind: 'shareLink'; token: string };
