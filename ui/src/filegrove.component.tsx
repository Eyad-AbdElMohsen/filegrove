import { use } from 'react';
import type { ReactElement } from 'react';
import { ConnectionContext } from './connection/contexts/connection.context.js';
import { ConnectedDrive } from './features/drive/components/connected-drive.component.js';
import { FilegroveProvider } from './filegrove-provider.component.js';
import type { FilegroveProps } from './types/filegrove-props.type.js';

/**
 * The whole file drive of the user who is signed in to your app. It needs the
 * Filegrove route in your backend, and no settings.
 */
export function Filegrove({
  credentials,
  endpoint,
  headers,
  ...props
}: FilegroveProps): ReactElement {
  const hasProvider = use(ConnectionContext) !== null;

  return hasProvider ? (
    <ConnectedDrive {...props} />
  ) : (
    <FilegroveProvider
      credentials={credentials}
      endpoint={endpoint}
      headers={headers}
      // Another backend has other users and files, so nothing may be kept.
      key={endpoint}
    >
      <ConnectedDrive {...props} />
    </FilegroveProvider>
  );
}
