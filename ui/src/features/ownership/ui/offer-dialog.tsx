import type { FoundUser, NodeView } from '@filegrove/sdk';
import { useState } from 'react';
import type { ReactElement } from 'react';
import { useFilegrove } from '../../../shared/hooks/use-filegrove.js';
import { useSession } from '../../../shared/hooks/use-session.js';
import { Button } from '../../../shared/ui/button.js';
import { DialogActions } from '../../../shared/ui/dialog-actions.js';
import { Dialog } from '../../../shared/ui/dialog.js';
import { PersonPicker } from '../../sharing/index.js';
import { useSendOffer } from '../hooks/use-send-offer.js';
import styles from './offer-dialog.module.css';

type OfferDialogProps = {
  node: NodeView;
  onClose: () => void;
};

/** Asks someone else to take over an item. */
export function OfferDialog({ node, onClose }: OfferDialogProps): ReactElement {
  const { messages } = useFilegrove();
  const { data: session } = useSession();
  const sendOffer = useSendOffer();
  const [person, setPerson] = useState<FoundUser | null>(null);

  function send(): void {
    if (person) {
      sendOffer.mutate(
        { nodeId: node.id, toUserId: person.id },
        { onSuccess: onClose },
      );
    }
  }

  return (
    <Dialog
      isPending={sendOffer.isPending}
      onClose={onClose}
      title={messages.offerTitle(node.name)}
    >
      {person ? (
        <div className={styles.person}>
          <bdi className={styles.name}>{person.name}</bdi>
          {person.details && (
            <p>
              <bdi>{person.details}</bdi>
            </p>
          )}
          <Button
            autoFocus
            onPress={() => {
              // The offer on its way already lets this person edit.
              if (!sendOffer.isPending) {
                sendOffer.reset();
                setPerson(null);
              }
            }}
            variant="quiet"
          >
            {messages.chooseSomeoneElse}
          </Button>
        </div>
      ) : (
        <PersonPicker
          excludedIds={session ? [session.userId] : []}
          label={messages.newOwner}
          onPick={setPerson}
        />
      )}
      <p>{messages.offerExplanation}</p>
      {node.type === 'folder' && <p>{messages.offerFolderNote}</p>}
      <DialogActions
        error={sendOffer.error}
        isConfirmDisabled={!person}
        isPending={sendOffer.isPending}
        label={messages.sendOffer}
        onCancel={onClose}
        onConfirm={send}
      />
    </Dialog>
  );
}
