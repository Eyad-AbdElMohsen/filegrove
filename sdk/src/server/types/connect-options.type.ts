import type { IncomingMessage, ServerResponse } from 'node:http';
import type { FoundUser } from '../../drive/types/drive-session.type.js';

/** A user of your app. */
export interface AppUser {
  /** Must never change, and never go to another person. */
  id: string;
  name: string;
}

export interface ConnectOptions<Request> {
  /**
   * Who is signed in, from your own session. Null or undefined when nobody is.
   * Never take the user from the body or the address of the request.
   */
  getUser: (
    request: Request,
  ) => AppUser | Promise<AppUser | null | undefined> | null | undefined;

  /**
   * Finds people whom this user may share with. Without it, users cannot add
   * people.
   */
  searchUsers?: (
    query: string,
    user: AppUser,
    request: Request,
  ) => FoundUser[] | Promise<FoundUser[]>;
}

export type NodeHandler<Request extends IncomingMessage> = (
  request: Request,
  response: ServerResponse,
  next?: (error?: unknown) => void,
) => Promise<void>;

export type WebHandler = (request: Request) => Promise<Response>;

/** What the route needs from a request, whatever the framework. */
export interface ConnectRequest {
  method: string | undefined;
  /** The address, with or without the origin. */
  url: string;
  hasRequiredHeader: boolean;
}

export interface ConnectAnswer {
  status: number;
  body: object;
}
