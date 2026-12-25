export interface Page<Item> {
  items: Item[];
  /** Send it as `cursor` to get the next page. Null on the last page. */
  nextCursor: string | null;
}

export interface CallOptions {
  /** Cancels the call, which then fails with the reason of the signal. */
  signal?: AbortSignal;
}

export interface PageOptions extends CallOptions {
  /** 50 by default, and 100 at most. */
  limit?: number;
  cursor?: string;
}
