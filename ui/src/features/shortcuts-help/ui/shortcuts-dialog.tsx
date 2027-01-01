import type { ReactElement } from 'react';
import { useFilegrove } from '../../../shared/hooks/use-filegrove.js';
import { Button } from '../../../shared/ui/button.js';
import { Dialog } from '../../../shared/ui/dialog.js';
import { SHORTCUTS } from '../constants.js';
import styles from './shortcuts-dialog.module.css';

type ShortcutsDialogProps = { onClose: () => void };

/** Everything that the keyboard can do with the items. */
export function ShortcutsDialog({
  onClose,
}: ShortcutsDialogProps): ReactElement {
  const { messages } = useFilegrove();
  const isMac = /mac/i.test(navigator.userAgent);

  return (
    <Dialog isPending={false} onClose={onClose} title={messages.shortcutsTitle}>
      <dl className={styles.shortcuts}>
        {SHORTCUTS.map(({ keys, macKeys, name }) => (
          <div className={styles.shortcut} key={name}>
            <dt>{messages.shortcuts[name]}</dt>
            <dd>
              <kbd className={styles.keys} dir="ltr">
                {isMac ? (macKeys ?? keys) : keys}
              </kbd>
            </dd>
          </div>
        ))}
      </dl>
      <div className={styles.actions}>
        <Button autoFocus onPress={onClose}>
          {messages.close}
        </Button>
      </div>
    </Dialog>
  );
}
