import type { ReactElement } from 'react';
import { DetailsDrawer } from '../../details/index.js';
import type { DownloadNodes } from '../../downloads/index.js';
import { PreviewDialog, useUserPreviewUrl } from '../../preview/index.js';
import type { LocationViewState } from '../hooks/use-location-view.js';
import { NodeDialog } from './node-dialog.js';

type LocationOverlaysProps = {
  onDownload: DownloadNodes;
  userId: string;
  view: Pick<
    LocationViewState,
    | 'closeDialog'
    | 'closePreview'
    | 'details'
    | 'dialog'
    | 'preview'
    | 'runAction'
  >;
};

/** What opens above the items: a question about them, or a look at a file. */
export function LocationOverlays({
  onDownload,
  userId,
  view,
}: LocationOverlaysProps): ReactElement {
  const { closeDialog, closePreview, details, dialog, preview } = view;
  const getPreviewUrl = useUserPreviewUrl();

  return (
    <>
      {details.node && (
        <DetailsDrawer
          node={details.node}
          onAction={view.runAction}
          onClose={view.details.close}
          userId={userId}
        />
      )}
      {dialog && <NodeDialog {...dialog} onClose={closeDialog} />}
      {preview && (
        <PreviewDialog
          {...preview}
          onClose={closePreview}
          getUrl={getPreviewUrl}
          onDownload={(fileId) => onDownload([{ id: fileId, type: 'file' }])}
        />
      )}
    </>
  );
}
