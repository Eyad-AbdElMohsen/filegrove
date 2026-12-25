import type { DriveChange } from '@filegrove/sdk';
import { useChangeListener } from '../../../connection/hooks/use-change-listener.hook.js';
import { useInvalidateNodes } from './use-invalidate-nodes.hook.js';
import { useRefreshNodes } from './use-refresh-nodes.hook.js';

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
