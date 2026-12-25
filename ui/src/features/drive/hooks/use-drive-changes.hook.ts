import type { DriveChange } from '@filegrove/sdk';
import { useQueryClient } from '@tanstack/react-query';
import { useChangeListener } from '../../../connection/hooks/use-change-listener.hook.js';
import { DRIVE_QUERY_KEYS } from '../constants/drive-query-keys.constant.js';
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
  const queryClient = useQueryClient();
  const refreshNodes = useRefreshNodes();

  useChangeListener((change) => {
    if (UPLOAD_ACTIONS.includes(change.action)) {
      refreshNodes();
    } else {
      void queryClient.invalidateQueries({ queryKey: DRIVE_QUERY_KEYS.nodes });
    }

    onChange?.(change);
  });
}
