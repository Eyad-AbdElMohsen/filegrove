import type { ReactElement } from 'react';
import { useFilegrove } from '../../../shared/hooks/use-filegrove.js';
import type { FilegroveLocation } from '../../../shared/types.js';
import { ListState } from '../../../shared/ui/list-state.js';
import type { DownloadNodes } from '../../downloads/index.js';
import { useNodeShortcuts } from '../../file-list/index.js';
import type { ViewMode } from '../../file-list/index.js';
import { useLocationView } from '../hooks/use-location-view.js';
import { getEmptyText } from '../utils/get-empty-text.js';
import { LocationHeader } from './location-header.js';
import { LocationItems } from './location-items.js';
import { LocationNotices } from './location-notices.js';
import { LocationOverlays } from './location-overlays.js';
import styles from './location-view.module.css';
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
  onViewChange: (mode: ViewMode) => void;
  viewMode: ViewMode;
};

/** The items of a section or folder, or the results of a search. */
export function LocationView({
  onFocusTaken,
  takesFocus,
  userId,
  onViewChange,
  viewMode,
  ...options
}: LocationViewProps): ReactElement {
  const { location, onDownload } = options;
  const { messages } = useFilegrove();
  const view = useLocationView(options);
  const { list, nodes } = view;
  const shortcuts = useNodeShortcuts({ ...view, onAction: view.runAction });

  return (
    <div className={styles.view} {...shortcuts} tabIndex={-1}>
      <LocationHeader
        location={location}
        onFocusTaken={onFocusTaken}
        onNavigate={options.onNavigate}
        takesFocus={takesFocus}
        view={view}
        viewMode={viewMode}
        onViewChange={onViewChange}
      />
      {!location.search && !location.folderId && (
        <SectionDetails section={location.section} />
      )}
      {nodes && (
        <LocationItems
          emptyText={getEmptyText(location, messages)}
          folderId={location.folderId ?? null}
          nodes={nodes}
          userId={userId}
          view={view}
          viewMode={viewMode}
        />
      )}
      <LocationNotices view={view} />
      <LocationOverlays onDownload={onDownload} userId={userId} view={view} />
      <ListState hasItems={nodes !== undefined} list={list} />
    </div>
  );
}
