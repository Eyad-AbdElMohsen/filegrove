import { useMoveNodes } from '../../move/index.js';
import { canPasteInto } from '../utils/can-paste-into.js';
import { useClipboard } from './use-clipboard.js';

export type Paste = {
  canPaste: boolean;
  paste: () => void;
};

/** Moves the items that were cut into the open place. */
export function usePaste(
  /** Null is the top of the own drive, and undefined takes nothing. */
  destinationId: string | null | undefined,
  onChange: (change: Promise<unknown>) => void,
): Paste {
  const { clear, cutNodes } = useClipboard();
  const moveNodes = useMoveNodes();
  const canPaste =
    destinationId !== undefined &&
    !moveNodes.isPending &&
    canPasteInto(destinationId, cutNodes);

  async function moveAndForget(destination: string | null): Promise<void> {
    await moveNodes.mutateAsync({
      destinationId: destination,
      nodeIds: cutNodes.map(({ id }) => id),
    });
    clear();
  }

  return {
    canPaste,
    paste: () => {
      if (canPaste) {
        onChange(moveAndForget(destinationId));
      }
    },
  };
}
