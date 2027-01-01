import { useState } from 'react';
import { useKeptChoice } from '../../../shared/hooks/use-kept-choice.js';
import { useNodeDetails } from '../../items/index.js';

export type FolderTreeState = {
  isOpen: (folderId: string) => boolean;
  isShown: boolean;
  openFolderId: string | undefined;
  setIsShown: (isShown: boolean) => void;
  toggle: (folderId: string) => void;
};

/** Knows which folders of the tree are open: the way to the one on screen too. */
export function useFolderTree(
  openFolderId: string | undefined,
): FolderTreeState {
  const [isShown, setIsShown] = useKeptChoice(
    'folder-tree',
    (kept) => kept === true,
  );
  const [choices, setChoices] = useState<ReadonlyMap<string, boolean>>(
    new Map(),
  );
  const { data: folder } = useNodeDetails(isShown ? openFolderId : undefined);

  // What the user opens or closes counts more than the folder on screen.
  function isOpen(folderId: string): boolean {
    return (
      choices.get(folderId) ??
      folder?.ancestors.some(({ id }) => id === folderId) ??
      false
    );
  }

  return {
    isOpen,
    isShown,
    openFolderId,
    setIsShown,
    toggle: (folderId) => {
      setChoices(new Map(choices).set(folderId, !isOpen(folderId)));
    },
  };
}
