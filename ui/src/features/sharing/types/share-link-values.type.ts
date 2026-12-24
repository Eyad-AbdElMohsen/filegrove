/** What the user has chosen for a share link. */
export interface ShareLinkValues {
  allowDownload: boolean;

  /** The last day on which it works, such as `2026-01-31`. Null for always. */
  lastDay: string | null;

  /** Empty keeps the password of an existing link. Null is for no password. */
  password: string | null;
}
