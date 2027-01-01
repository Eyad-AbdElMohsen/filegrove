import type { DriveChange } from '@filegrove/sdk';
import { useChangeListener } from '../../../shared/hooks/use-change-listener.js';
import { useInvalidateNodes, useRefreshNodes } from '../../items/index.js';

/** Many of these can come shortly after each other. */
const UPLOAD_ACTIONS: DriveChange['action'][] = [
  'createFolder',
  'replaceContent',
  'upload',
];

/** Loads the lists again after a change here or in the app, and tells the app. */
export function useDriveChanges(
  onChange: ((change: DriveChange) => void) | undefined,
): void {
  const invalidateNodes = useInvalidateNodes();
  const refreshNodes = useRefreshNodes();

  useChangeListener((change) => {
    if (UPLOAD_ACTIONS.includes(change.action)) {
      refreshNodes();
    } else {
      void invalidateNodes();
    }

    onChange?.(change);
  });
}
