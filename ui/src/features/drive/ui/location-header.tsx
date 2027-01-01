import type { ReactElement } from 'react';
import type { FilegroveLocation } from '../../../shared/types.js';
import { ArrangeMenus } from '../../arranging/index.js';
import { NewFolderButton } from '../../create-folder/index.js';
import { SelectionBar, ViewToggle } from '../../file-list/index.js';
import type { ViewMode } from '../../file-list/index.js';
import { Breadcrumbs } from '../../folder-path/index.js';
import { UploadButton } from '../../uploads/index.js';
import type { LocationViewState } from '../hooks/use-location-view.js';
import styles from './location-view.module.css';

type LocationHeaderProps = {
  location: FilegroveLocation;
  onFocusTaken: () => void;
  onNavigate: (location: FilegroveLocation) => void;
  onViewChange: (mode: ViewMode) => void;
  viewMode: ViewMode;
  takesFocus: boolean;
  view: Pick<
    LocationViewState,
    'arrangement' | 'canAddItems' | 'drag' | 'runAction' | 'selection'
  >;
};

/** Where the user is, and what they can add here or do with the selection. */
export function LocationHeader({
  location,
  onFocusTaken,
  onNavigate,
  onViewChange,
  viewMode,
  takesFocus,
  view: { arrangement, canAddItems, drag, runAction, selection },
}: LocationHeaderProps): ReactElement {
  const { select, selectedNodes } = selection;
  const folderId = location.folderId ?? null;

  return (
    <div className={styles.header}>
      <Breadcrumbs
        drag={drag}
        location={location}
        onFocusTaken={onFocusTaken}
        onNavigate={onNavigate}
        takesFocus={takesFocus}
      />
      <div className={styles.tools}>
        {canAddItems && selectedNodes.length === 0 && (
          <div className={styles.addButtons}>
            <NewFolderButton parentId={folderId} />
            <UploadButton folderId={folderId} />
          </div>
        )}
        {selectedNodes.length > 0 && (
          <SelectionBar
            nodes={selectedNodes}
            onAction={runAction}
            onClear={() => {
              select(new Set());
            }}
          />
        )}
        <div className={styles.viewOptions}>
          <ArrangeMenus arrangement={arrangement} />
          <ViewToggle mode={viewMode} onChange={onViewChange} />
        </div>
      </div>
    </div>
  );
}
