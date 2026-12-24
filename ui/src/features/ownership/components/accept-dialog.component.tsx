import type { ReactElement } from 'react';
import type { Schemas } from '../../../api/types/api-client.type.js';
import { DialogActions } from '../../../common/components/dialog-actions.component.js';
import { Dialog } from '../../../common/components/dialog.component.js';
import { useFilegrove } from '../../../common/hooks/use-filegrove.hook.js';
import { useAnswerOffer } from '../hooks/use-answer-offer.hook.js';

/** The user cannot give the item back alone, so this asks first. */
export function AcceptDialog({
  offer: { id, node },
  onClose,
}: {
  offer: Schemas['InvitationResponseDto'];
  onClose: () => void;
}): ReactElement {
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
