import type { NodeView } from '@filegrove/sdk';
import { useRef } from 'react';
import type { ReactElement } from 'react';
import { useFilegrove } from '../../../shared/hooks/use-filegrove.js';
import { DialogActions } from '../../../shared/ui/dialog-actions.js';
import { Dialog } from '../../../shared/ui/dialog.js';
import { useUploadQueue } from '../hooks/use-upload-queue.js';
import { FileInput } from './file-input.js';

type ReplaceDialogProps = {
  node: NodeView;
  onClose: () => void;
};

/** Explains what happens to a file, and then asks for its new content. */
export function ReplaceDialog({
  node,
  onClose,
}: ReplaceDialogProps): ReactElement {
  const { messages } = useFilegrove();
  const queue = useUploadQueue();
  const inputRef = useRef<HTMLInputElement>(null);

  function replaceContent([file]: File[]): void {
    if (file && node.contentId) {
      queue.replaceContent(file, { ...node, contentId: node.contentId });
      onClose();
    }
  }

  return (
    <Dialog
      isPending={false}
      onClose={onClose}
      title={messages.actions.replace}
    >
      <p>
        <bdi>{node.name}</bdi>
      </p>
      <p>{messages.replaceExplanation}</p>
      <DialogActions
        error={null}
        isConfirmDisabled={false}
        isPending={false}
        label={messages.chooseFile}
        onCancel={onClose}
        onConfirm={() => inputRef.current?.click()}
      />
      <FileInput onSelect={replaceContent} ref={inputRef} />
    </Dialog>
  );
}
