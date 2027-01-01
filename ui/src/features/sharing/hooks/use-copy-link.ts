import { useEffect, useState } from 'react';
import { useDrive } from '../../../shared/hooks/use-drive.js';
import { createLink, useSharePageUrl } from '../../share-links/index.js';

/** How long it says that the link was copied. */
const SHOWN_MILLISECONDS = 4000;

type CopyLink = {
  /** False when the link opens nothing yet, or the browser forbids copying. */
  copyLink: (nodeId: string) => Promise<boolean>;
  isCopied: boolean;
};

/** Copies the link of an item that is open to anyone who has it. */
export function useCopyLink(): CopyLink {
  const drive = useDrive();
  const sharePageUrl = useSharePageUrl();
  const [isCopied, setIsCopied] = useState(false);

  // The message goes away by itself, because there is nothing to do about it.
  useEffect(() => {
    const timer = isCopied
      ? setTimeout(() => {
          setIsCopied(false);
        }, SHOWN_MILLISECONDS)
      : undefined;

    return () => {
      clearTimeout(timer);
    };
  }, [isCopied]);

  async function copyLink(nodeId: string): Promise<boolean> {
    const { effectiveRole } = await drive.links.getAccess(nodeId);

    if (!effectiveRole || !sharePageUrl) {
      return false;
    }

    try {
      await navigator.clipboard.writeText(
        createLink(sharePageUrl, { node: nodeId }),
      );
    } catch {
      return false;
    }

    setIsCopied(true);

    return true;
  }

  return { copyLink, isCopied };
}
