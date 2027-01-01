import type { ReactElement } from 'react';
import type { FilegroveLocation } from '../../../shared/types.js';
import { NewFolderButton } from '../../create-folder/index.js';
import { SelectionBar } from '../../file-list/index.js';
import { Breadcrumbs } from '../../folder-path/index.js';
import { UploadButton } from '../../uploads/index.js';
import type { LocationViewState } from '../hooks/use-location-view.js';
import styles from './location-view.module.css';

type LocationHeaderProps = {
  location: FilegroveLocation;
  onFocusTaken: () => void;
  onNavigate: (location: FilegroveLocation) => void;
  takesFocus: boolean;
  view: Pick<
    LocationViewState,
    'canAddItems' | 'drag' | 'runAction' | 'selection'
  >;
};

/** Where the user is, and what they can add here or do with the selection. */
export function LocationHeader({
  location,
  onFocusTaken,
  onNavigate,
  takesFocus,
  view: { canAddItems, drag, runAction, selection },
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
    </div>
  );
}
