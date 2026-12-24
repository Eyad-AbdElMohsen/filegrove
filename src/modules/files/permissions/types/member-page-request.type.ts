export interface MemberPageRequest {
  /** The last user of the previous page. */
  afterUserId?: string | undefined;
  limit: number;
}
