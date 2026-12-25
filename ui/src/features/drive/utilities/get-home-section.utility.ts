import type { NodeView } from '@filegrove/sdk';
import type { Section } from '../../../types/filegrove-location.type.js';

/** Where an item really is, also when it was found by search or by its star. */
export function getHomeSection({
  isInOwnDrive,
  isInTrash,
}: Pick<NodeView, 'isInOwnDrive' | 'isInTrash'>): Section {
  if (isInTrash) {
    return 'trash';
  }

  return isInOwnDrive ? 'myFiles' : 'sharedWithMe';
}
