import type { Invitation } from '@filegrove/sdk';
import type { ReactElement } from 'react';
import { useFilegrove } from '../../../shared/hooks/use-filegrove.js';
import { DialogActions } from '../../../shared/ui/dialog-actions.js';
import { Dialog } from '../../../shared/ui/dialog.js';
import { useAnswerOffer } from '../hooks/use-answer-offer.js';

type AcceptDialogProps = {
  offer: Invitation;
  onClose: () => void;
};

/** The user cannot give the item back alone, so this asks first. */
export function AcceptDialog({
  offer: { id, node },
  onClose,
}: AcceptDialogProps): ReactElement {
  const { messages } = useFilegrove();
  const answerOffer = useAnswerOffer();

  return (
    <Dialog
      isPending={answerOffer.isPending}
      onClose={onClose}
      title={messages.acceptTitle(node.name)}
    >
      <p>{messages.acceptExplanation}</p>
      <DialogActions
        error={answerOffer.error}
        isConfirmDisabled={false}
        isPending={answerOffer.isPending}
        label={messages.offerAnswers.accept}
        onCancel={onClose}
        onConfirm={() => {
          answerOffer.mutate(
            { answer: 'accept', offerId: id },
            { onSuccess: onClose },
          );
        }}
      />
    </Dialog>
  );
}
