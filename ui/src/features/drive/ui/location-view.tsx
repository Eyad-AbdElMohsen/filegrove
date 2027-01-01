import type { ReactElement } from 'react';
import { useFilegrove } from '../../../shared/hooks/use-filegrove.js';
import type { FilegroveLocation } from '../../../shared/types.js';
import { ListState } from '../../../shared/ui/list-state.js';
import type { DownloadNodes } from '../../downloads/index.js';
import { NodeTable } from '../../file-list/index.js';
import { PreviewDialog, useUserPreviewUrl } from '../../preview/index.js';
import { useLocationView } from '../hooks/use-location-view.js';
import { getEmptyText } from '../utils/get-empty-text.js';
import { LocationHeader } from './location-header.js';
import styles from './location-view.module.css';
import { NodeDialog } from './node-dialog.js';
import { SectionDetails } from './section-details.js';

type LocationViewProps = {
  location: FilegroveLocation;
  /** Gets each change that is sent from here, to explain it when it fails. */
  onChange: (change: Promise<unknown>) => void;
  onDownload: DownloadNodes;
  onFocusTaken: () => void;
  onNavigate: (location: FilegroveLocation) => void;
  takesFocus: boolean;
  userId: string;
};

/** The items of a section or folder, or the results of a search. */
export function LocationView({
  onFocusTaken,
  takesFocus,
  userId,
  ...options
}: LocationViewProps): ReactElement {
  const { location, onDownload } = options;
  const { messages } = useFilegrove();
  const view = useLocationView(options);
  const { dialog, list, nodes, preview, selection } = view;
  const getPreviewUrl = useUserPreviewUrl();

  return (
    <div className={styles.view}>
      <LocationHeader
        location={location}
        onFocusTaken={onFocusTaken}
        onNavigate={options.onNavigate}
        takesFocus={takesFocus}
        view={view}
      />
      {!location.search && !location.folderId && (
        <SectionDetails section={location.section} />
      )}
      {nodes && (
        <NodeTable
          drag={view.drag}
          emptyText={getEmptyText(location, messages)}
          list={list}
          nodes={nodes}
          onAction={view.runAction}
          onSelect={selection.select}
          selectedIds={selection.selectedIds}
          userId={userId}
        />
      )}
      {dialog && <NodeDialog {...dialog} onClose={view.closeDialog} />}
      {preview && (
        <PreviewDialog
          {...preview}
          onClose={view.closePreview}
          getUrl={getPreviewUrl}
          onDownload={(fileId) => onDownload([{ id: fileId, type: 'file' }])}
        />
      )}
      <ListState hasItems={nodes !== undefined} list={list} />
    </div>
  );
}
