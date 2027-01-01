import { use } from 'react';
import type { ReactElement } from 'react';
import { ConnectedDrive } from './features/drive/index.js';
import { FilegroveProvider } from './filegrove-provider.js';
import { ConnectionContext } from './shared/hooks/use-connection.js';
import type { FilegroveProps } from './shared/types.js';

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
    >
      <ConnectedDrive {...props} />
    </FilegroveProvider>
  );
}
