/** Each one has a variable of the environment that it replaces. */
export interface FilegroveClientOptions {
  /** `FILEGROVE_URL`: where this backend reaches Filegrove. */
  url?: string;
  /** `FILEGROVE_API_KEY`: the `API_KEY` of Filegrove. */
  apiKey?: string;
  /** `FILEGROVE_PUBLIC_URL`: where browsers reach it. The same by default. */
  publicUrl?: string;
}

export interface ServerConfig {
  url: string;
  apiKey: string;
  publicUrl: string;
}
