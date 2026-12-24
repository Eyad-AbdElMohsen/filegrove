import { useState } from 'react';
import type { ReactElement } from 'react';
import type { Schemas } from '../../../api/types/api-client.type.js';
import { Button } from '../../../common/components/button.component.js';
import { DialogActions } from '../../../common/components/dialog-actions.component.js';
import { Dialog } from '../../../common/components/dialog.component.js';
import { useFilegrove } from '../../../common/hooks/use-filegrove.hook.js';
import type { AppUser } from '../../../types/app-user.type.js';
import { useCurrentUser } from '../../drive/hooks/use-current-user.hook.js';
import { PersonPicker } from '../../sharing/components/person-picker.component.js';
import { useSendOffer } from '../hooks/use-send-offer.hook.js';
import styles from './offer-dialog.module.css';

/** Asks someone else to take over an item. */
export function OfferDialog({
  node,
  onClose,
}: {
  node: Schemas['NodeViewResponseDto'];
  onClose: () => void;
}): ReactElement {
  const { messages } = useFilegrove();
  const { data: user } = useCurrentUser();
  const sendOffer = useSendOffer();
  const [person, setPerson] = useState<AppUser | null>(null);

  function send(): void {
    if (person) {
      sendOffer.mutate(
        { externalId: person.externalId, nodeId: node.id },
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
          excludedIds={user ? [user.externalId] : []}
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
