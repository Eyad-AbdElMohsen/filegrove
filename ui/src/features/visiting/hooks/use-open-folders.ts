import type { PublicNode } from '@filegrove/sdk';
import { useState } from 'react';

type OpenFolders = {
  /** The one on screen. */
  folder: PublicNode;

  /** From the folder of the link to the one on screen. */
  folders: PublicNode[];
  goBackTo: (depth: number) => void;
  openFolder: (folder: PublicNode) => void;
};

/** The way of a visitor through the folders of a link. */
export function useOpenFolders(root: PublicNode): OpenFolders {
  const [foldersInside, setFoldersInside] = useState<PublicNode[]>([]);

  return {
    folder: foldersInside.at(-1) ?? root,
    folders: [root, ...foldersInside],
    goBackTo: (depth) => {
      setFoldersInside(foldersInside.slice(0, depth));
    },
    openFolder: (folder) => {
      setFoldersInside([...foldersInside, folder]);
    },
  };
}
