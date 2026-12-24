import type { FilegroveLocation } from '../../../types/filegrove-location.type.js';
import { useNodeDetails } from './use-node-details.hook.js';

/** Whether a place takes new items. False until the role is known. */
export function useCanAddItems({
  folderId,
  search,
  section,
}: FilegroveLocation): boolean {
  const { data: folder, error } = useNodeDetails(search ? undefined : folderId);

  if (search) {
    return false;
  }

  if (!folderId) {
    return section === 'myFiles';
  }

  return (
    folder !== undefined &&
    !error &&
    !folder.isInTrash &&
    folder.role !== 'viewer'
  );
}
