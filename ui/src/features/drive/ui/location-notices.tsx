import type { ReactElement } from 'react';
import { useFilegrove } from '../../../shared/hooks/use-filegrove.js';
import { StatusBar } from '../../../shared/ui/status-bar.js';
import { ClipboardBar } from '../../clipboard/index.js';
import { TrashNotice } from '../../trash/index.js';
import type { LocationViewState } from '../hooks/use-location-view.js';

type LocationNoticesProps = {
  view: Pick<LocationViewState, 'isLinkCopied' | 'pasting' | 'trash'>;
};

/** Below the items: what has just happened, and what waits for the user. */
export function LocationNotices({
  view: { isLinkCopied, pasting, trash },
}: LocationNoticesProps): ReactElement {
  const { messages } = useFilegrove();

  return (
    <>
      {isLinkCopied && <StatusBar text={messages.linkCopied} />}
      <ClipboardBar pasting={pasting} />
      <TrashNotice trash={trash} />
    </>
  );
}
