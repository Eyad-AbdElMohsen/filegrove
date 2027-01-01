import type { ReactElement } from 'react';
import { GroupDialog } from '../../create-folder/index.js';
import { MoveDialog } from '../../move/index.js';
import { OfferDialog } from '../../ownership/index.js';
import { RenameDialog } from '../../rename/index.js';
import { ShareDialog } from '../../sharing/index.js';
import { DeleteDialog, LeaveDialog, RemoveDialog } from '../../trash/index.js';
import { ReplaceDialog } from '../../uploads/index.js';
import type { OpenDialog } from '../types.js';

type NodeDialogProps = OpenDialog & { onClose: () => void };

/** The dialog of an action that the user chose from a menu. */
export function NodeDialog({
  action,
  nodes,
  onClose,
}: NodeDialogProps): ReactElement | null {
  const [firstNode] = nodes;

  if (!firstNode) {
    return null;
  }

  switch (action) {
    case 'rename':
      return <RenameDialog node={firstNode} onClose={onClose} />;

    case 'replace':
      return <ReplaceDialog node={firstNode} onClose={onClose} />;

    case 'share':
      return (
        <ShareDialog firstTab="people" node={firstNode} onClose={onClose} />
      );

    case 'copyLink':
      // The link opens nothing yet, or the browser does not allow copying.
      return (
        <ShareDialog firstTab="links" node={firstNode} onClose={onClose} />
      );

    case 'offer':
      return <OfferDialog node={firstNode} onClose={onClose} />;

    case 'move':
      return <MoveDialog nodes={nodes} onClose={onClose} />;

    case 'group':
      return <GroupDialog nodes={nodes} onClose={onClose} />;

    case 'delete':
      return <DeleteDialog nodes={nodes} onClose={onClose} />;

    case 'remove':
      return <RemoveDialog nodes={nodes} onClose={onClose} />;

    case 'leave':
      return <LeaveDialog node={firstNode} onClose={onClose} />;
  }
}
