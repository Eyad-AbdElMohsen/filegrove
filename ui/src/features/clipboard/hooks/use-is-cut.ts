import type { NodeView } from '@filegrove/sdk';
import { useClipboard } from './use-clipboard.js';

/** Whether an item waits for its new folder, which the lists show. */
export function useIsCut(node: NodeView): boolean {
  return useClipboard().cutNodes.some(({ id }) => id === node.id);
}
