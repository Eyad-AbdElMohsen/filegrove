import { useRef } from 'react';
import type { ReactElement } from 'react';
import type { Schemas } from '../../../api/types/api-client.type.js';
import { DialogActions } from '../../../common/components/dialog-actions.component.js';
import { Dialog } from '../../../common/components/dialog.component.js';
import { useFilegrove } from '../../../common/hooks/use-filegrove.hook.js';
import { useUploadQueue } from '../hooks/use-upload-queue.hook.js';
import { FileInput } from './file-input.component.js';

/** Explains what happens to a file, and then asks for its new content. */
export function ReplaceDialog({
  node,
  onClose,
}: {
  node: Schemas['NodeViewResponseDto'];
  onClose: () => void;
}): ReactElement {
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
