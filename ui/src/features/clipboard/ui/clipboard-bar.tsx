import type { ReactElement } from 'react';
import { useFilegrove } from '../../../shared/hooks/use-filegrove.js';
import { Button } from '../../../shared/ui/button.js';
import { StatusBar } from '../../../shared/ui/status-bar.js';
import { useClipboard } from '../hooks/use-clipboard.js';
import type { Paste } from '../hooks/use-paste.js';

type ClipboardBarProps = { pasting: Paste };

/** Reminds of the items that were cut, and puts them into the open place. */
export function ClipboardBar({
  pasting: { canPaste, paste },
}: ClipboardBarProps): ReactElement | null {
  const { focusDrive, messages } = useFilegrove();
  const { clear, cutNodes } = useClipboard();

  if (cutNodes.length === 0) {
    return null;
  }

  return (
    <StatusBar text={messages.cutCount(cutNodes.length)}>
      <Button isDisabled={!canPaste} onPress={paste}>
        {messages.pasteHere}
      </Button>
      <Button
        onPress={() => {
          // The button goes away, and the focus must not go with it.
          focusDrive();
          clear();
        }}
        variant="quiet"
      >
        {messages.cancel}
      </Button>
    </StatusBar>
  );
}
