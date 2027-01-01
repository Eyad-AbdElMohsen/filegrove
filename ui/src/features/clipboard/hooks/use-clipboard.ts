import type { NodeView } from '@filegrove/sdk';
import { createContext, use } from 'react';

export type Clipboard = {
  clear: () => void;
  cut: (nodes: NodeView[]) => void;
  cutNodes: NodeView[];
};

export const ClipboardContext = createContext<Clipboard | null>(null);

/** The items that wait for their new folder. The whole drive shares them. */
export function useClipboard(): Clipboard {
  const clipboard = use(ClipboardContext);

  if (!clipboard) {
    throw new Error('Render this inside ClipboardProvider');
  }

  return clipboard;
}
