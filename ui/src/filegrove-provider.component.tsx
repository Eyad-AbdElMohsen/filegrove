import type { ReactElement } from 'react';
import { ConnectionContext } from './connection/contexts/connection.context.js';
import { useNewConnection } from './connection/hooks/use-new-connection.hook.js';
import type { FilegroveProviderProps } from './types/filegrove-provider-props.type.js';

/**
 * Shares one connection between `Filegrove` and your own components, which get
 * it from `useDrive`. A change through one of them shows in all.
 */
export function FilegroveProvider({
  children,
  ...options
}: FilegroveProviderProps): ReactElement {
  return (
    <ConnectionContext value={useNewConnection(options)}>
      {children}
    </ConnectionContext>
  );
}
