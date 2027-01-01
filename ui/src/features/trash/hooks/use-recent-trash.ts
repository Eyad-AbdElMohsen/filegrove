import { useState } from 'react';
import { useRestoreNodes } from './use-restore-nodes.js';
import { useTrashNodes } from './use-trash-nodes.js';

export type RecentTrash = {
  /** How many items the user can still bring back. */
  count: number;
  forget: () => void;
  moveToTrash: (nodeIds: string[]) => void;
  undo: () => void;
};

/** Moves items to the trash, and remembers the last ones to bring them back. */
export function useRecentTrash(
  onChange: (change: Promise<unknown>) => void,
): RecentTrash {
  const [trashedIds, setTrashedIds] = useState<string[]>([]);
  const trashNodes = useTrashNodes();
  const restoreNodes = useRestoreNodes();

  async function trashAndRemember(nodeIds: string[]): Promise<void> {
    await trashNodes.mutateAsync(nodeIds);
    setTrashedIds(nodeIds);
  }

  return {
    count: trashedIds.length,
    forget: () => {
      setTrashedIds([]);
    },
    moveToTrash: (nodeIds) => {
      onChange(trashAndRemember(nodeIds));
    },
    undo: () => {
      setTrashedIds([]);
      onChange(restoreNodes.mutateAsync(trashedIds));
    },
  };
}
