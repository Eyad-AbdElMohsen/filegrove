import type { ReactElement, ReactNode } from 'react';
import { ConnectionContext } from './shared/hooks/use-connection.js';
import { useNewConnection } from './shared/hooks/use-new-connection.js';
import type { ConnectionOptions } from './shared/types.js';

export type FilegroveProviderProps = {
  children: ReactNode;
} & ConnectionOptions;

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
