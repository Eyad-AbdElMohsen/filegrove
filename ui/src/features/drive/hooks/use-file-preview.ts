import type { NodeView } from '@filegrove/sdk';
import { useState } from 'react';
import type { OpenPreview } from '../../preview/index.js';

type FilePreview = {
  closePreview: () => void;
  openPreview: (fileId: string) => void;
  preview: OpenPreview | null;
};

/** Remembers which file of a place is open to look at, and the ones beside it. */
export function useFilePreview(
  nodes: NodeView[] | undefined,
  hasLostAccess: boolean,
): FilePreview {
  const [preview, setPreview] = useState<OpenPreview | null>(null);

  // Nothing of a place stays open when the user loses access to it.
  if (preview && hasLostAccess) {
    setPreview(null);
  }

  return {
    closePreview: () => {
      setPreview(null);
    },
    openPreview: (fileId) => {
      setPreview({
        files: nodes?.filter(({ type }) => type === 'file') ?? [],
        firstFileId: fileId,
      });
    },
    preview,
  };
}
