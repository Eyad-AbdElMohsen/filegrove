/** What your backend tells the browser about the user who is signed in. */
export interface DriveSession {
  /** The address of Filegrove as the browser sees it, without `/v1`. */
  apiUrl: string;
  /** The user's id in your app. */
  userId: string;
  token: string;
  canSearchUsers: boolean;
}

export interface SessionRequest {
  /** The token that Filegrove refused, so a cache can drop it. */
  refusedToken?: string;
  signal: AbortSignal;
}

export type SessionLoader = (request: SessionRequest) => Promise<DriveSession>;

/** What your backend answers to a search. */
export interface FoundUsers {
  /** Who is signed in. */
  userId: string;
  users: FoundUser[];
}

/** Someone to share with. */
export interface FoundUser {
  id: string;
  name: string;
  /** Tells people with the same name apart, such as an email address. */
  details?: string;
}
