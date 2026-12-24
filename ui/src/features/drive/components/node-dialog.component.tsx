import type { ReactElement } from 'react';
import { GroupDialog } from '../../organizing/components/group-dialog.component.js';
import { MoveDialog } from '../../organizing/components/move-dialog.component.js';
import { RenameDialog } from '../../organizing/components/rename-dialog.component.js';
import { OfferDialog } from '../../ownership/components/offer-dialog.component.js';
import { ShareDialog } from '../../sharing/components/share-dialog.component.js';
import { DeleteDialog } from '../../trash/components/delete-dialog.component.js';
import { LeaveDialog } from '../../trash/components/leave-dialog.component.js';
import { RemoveDialog } from '../../trash/components/remove-dialog.component.js';
import { ReplaceDialog } from '../../uploads/components/replace-dialog.component.js';
import type { OpenDialog } from '../types/open-dialog.type.js';

/** The dialog of an action that the user chose from a menu. */
export function NodeDialog({
  action,
  nodes,
  onClose,
}: OpenDialog & { onClose: () => void }): ReactElement | null {
  const [firstNode] = nodes;

  switch (action) {
    case 'rename':
      return firstNode ? (
        <RenameDialog node={firstNode} onClose={onClose} />
      ) : null;

    case 'replace':
      return firstNode ? (
        <ReplaceDialog node={firstNode} onClose={onClose} />
      ) : null;

    case 'share':
      return firstNode ? (
        <ShareDialog node={firstNode} onClose={onClose} />
      ) : null;

    case 'offer':
      return firstNode ? (
        <OfferDialog node={firstNode} onClose={onClose} />
      ) : null;

    case 'move':
      return <MoveDialog nodes={nodes} onClose={onClose} />;

    case 'group':
      return <GroupDialog nodes={nodes} onClose={onClose} />;

    case 'delete':
      return <DeleteDialog nodes={nodes} onClose={onClose} />;

    case 'remove':
      return <RemoveDialog nodes={nodes} onClose={onClose} />;

    case 'leave':
      return firstNode ? (
        <LeaveDialog node={firstNode} onClose={onClose} />
      ) : null;
  }
}
