import type { FilegroveError } from '../../api/errors/filegrove.error.js';
import type { DriveChange } from './drive-change.type.js';
import type { SessionLoader } from './drive-session.type.js';

export interface DriveClientOptions {
  /** The route in your backend. `/api/filegrove` by default. */
  endpoint?: string;
  /** Sent to your route, such as the token that your app signs in with. */
  headers?: () => Promise<Record<string, string>> | Record<string, string>;
  /** Whether cookies go to your route. `same-origin` by default. */
  credentials?: RequestCredentials;
  /** Replaces the route. A backend uses `asUser` instead. */
  getSession?: SessionLoader;
  /** Called after this client changed something. */
  onChange?: (change: DriveChange) => void;
  /** Called when someone else signed in, which closes this client. */
  onClose?: (error: FilegroveError) => void;
}
