/** Where core is, and what proves who asks. */
export interface ApiConnection {
  apiUrl: string;
  headers: Record<string, string>;
}

export interface ApiAccess {
  /** Aborted when nothing may be sent any more. */
  signal: AbortSignal;

  connect(): Promise<ApiConnection>;

  /** Called when core no longer accepts the connection. */
  reconnect?(refused: ApiConnection): Promise<ApiConnection>;
}
