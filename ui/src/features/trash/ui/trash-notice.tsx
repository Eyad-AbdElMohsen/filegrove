import { X } from 'lucide-react';
import type { ReactElement } from 'react';
import { useFilegrove } from '../../../shared/hooks/use-filegrove.js';
import { Button } from '../../../shared/ui/button.js';
import { IconButton } from '../../../shared/ui/icon-button.js';
import { StatusBar } from '../../../shared/ui/status-bar.js';
import type { RecentTrash } from '../hooks/use-recent-trash.js';

type TrashNoticeProps = {
  trash: RecentTrash;
};

/** Says what has just moved to the trash, and brings it back. */
export function TrashNotice({
  trash: { count, forget, undo },
}: TrashNoticeProps): ReactElement | null {
  const { focusDrive, messages } = useFilegrove();

  if (count === 0) {
    return null;
  }

  /** The button goes away, and the focus must not go with it. */
  function leave(onLeave: () => void): void {
    focusDrive();
    onLeave();
  }

  return (
    <StatusBar text={messages.trashedCount(count)}>
      <Button
        onPress={() => {
          leave(undo);
        }}
        variant="quiet"
      >
        {messages.undo}
      </Button>
      <IconButton
        icon={X}
        label={messages.dismiss}
        onPress={() => {
          leave(forget);
        }}
      />
    </StatusBar>
  );
}
