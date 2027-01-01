import type { NodeView } from '@filegrove/sdk';
import { useMemo, useState } from 'react';
import type { ReactElement, ReactNode } from 'react';
import { ClipboardContext } from '../hooks/use-clipboard.js';

type ClipboardProviderProps = { children: ReactNode };

/** Keeps the items that were cut while the user goes to another folder. */
export function ClipboardProvider({
  children,
}: ClipboardProviderProps): ReactElement {
  const [cutNodes, setCutNodes] = useState<NodeView[]>([]);
  // Every row reads this, so it only changes together with the items.
  const clipboard = useMemo(
    () => ({
      clear: () => {
        setCutNodes([]);
      },
      cut: setCutNodes,
      cutNodes,
    }),
    [cutNodes],
  );

  return <ClipboardContext value={clipboard}>{children}</ClipboardContext>;
}
