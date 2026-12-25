import { DriveClient } from '@filegrove/sdk';
import type { ChangeListener } from '@filegrove/sdk';
import { callApp } from '../../common/utilities/call-app.utility.js';
import type { ConnectionOptions } from '../types/connection-options.type.js';

let lastId = 0;

/** The client of one user, for as long as something on the page needs it. */
export class ConnectionService {
  /** Changes with the user, so nothing of the last one stays on screen. */
  readonly id = (lastId += 1);

  readonly drive: DriveClient;

  private readonly listeners = new Set<ChangeListener>();

  private onClosed: (() => void) | null = null;

  private isClosed = false;

  private lastWork: Promise<unknown> = Promise.resolve();

  constructor(private readonly options: ConnectionOptions) {
    this.drive = new DriveClient({
      ...options,
      onChange: (change) => {
        for (const listener of this.listeners) {
          callApp(() => {
            listener(change);
          });
        }
      },
      // Someone else has signed in to the app.
      onClose: () => {
        this.isClosed = true;
        this.onClosed?.();
      },
    });
  }

  /** False when the app has changed where its requests go. */
  leadsTo({ credentials, endpoint }: ConnectionOptions): boolean {
    return (
      this.options.endpoint === endpoint &&
      this.options.credentials === credentials
    );
  }

  /**
   * Keeps the client open until the returned function is called. `onClosed` has
   * to replace this connection.
   */
  hold(onClosed: () => void): () => void {
    this.onClosed = onClosed;

    if (this.isClosed) {
      onClosed();
    }

    return () => {
      this.onClosed = null;
      // In development, React takes everything off the page and puts it back at
      // once, which must not end the connection.
      queueMicrotask(() => {
        if (!this.onClosed) {
          void this.close();
        }
      });
    };
  }

  /** Calls the listener after every change through this client. */
  readonly subscribe = (listener: ChangeListener): (() => void) => {
    this.listeners.add(listener);

    return () => {
      this.listeners.delete(listener);
    };
  };

  /** The client closes after this, such as freeing the space of uploads. */
  finishFirst(work: Promise<unknown>): void {
    this.lastWork = Promise.allSettled([this.lastWork, work]);
  }

  private async close(): Promise<void> {
    this.isClosed = true;
    await this.lastWork;
    this.drive.close();
  }
}
