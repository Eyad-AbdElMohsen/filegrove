import type { Schemas } from '../../../api/types/api-client.type.js';
import type { Section } from '../../../types/filegrove-location.type.js';

/** Where an item really is, also when it was found by search or by its star. */
export function getHomeSection({
  isInOwnDrive,
  isInTrash,
}: Pick<
  Schemas['NodeViewResponseDto'],
  'isInOwnDrive' | 'isInTrash'
>): Section {
  if (isInTrash) {
    return 'trash';
  }

  return isInOwnDrive ? 'myFiles' : 'sharedWithMe';
}
