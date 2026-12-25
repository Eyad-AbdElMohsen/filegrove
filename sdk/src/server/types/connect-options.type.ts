import type { IncomingMessage, ServerResponse } from 'node:http';
import type { UserId } from '../../api/types/user-id.type.js';
import type { FoundUser } from '../../drive/types/drive-session.type.js';

/** A user of your app. */
export interface AppUser {
  /** Must never change, and never go to another person. */
  id: UserId;
  name: string;
}

export interface ConnectOptions<Request, User extends AppUser = AppUser> {
  /**
   * Who is signed in, from your own session. Null or undefined when nobody is.
   * Never take the user from the body or the address of the request.
   */
  getUser: (
    request: Request,
  ) => User | Promise<User | null | undefined> | null | undefined;

  /**
   * Finds people whom this user may share with. `user` is what `getUser` gave. Without it, users cannot add
   * people.
   */
  searchUsers?: (
    query: string,
    user: User,
    request: Request,
  ) => FoundAppUser[] | Promise<FoundAppUser[]>;
}

/** Someone whom your `searchUsers` found. */
export interface FoundAppUser extends Omit<FoundUser, 'id'> {
  id: UserId;
}

export type NodeHandler<Request extends IncomingMessage> = (
  request: Request,
  response: ServerResponse,
  next?: (error?: unknown) => void,
) => void;

export type WebHandler<WebRequest extends Request> = (
  request: WebRequest,
) => Promise<Response>;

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
