import { X } from 'lucide-react';
import type { ReactElement } from 'react';
import { useFilegrove } from '../hooks/use-filegrove.js';
import { describeError } from '../utils/describe-error.js';
import { IconButton } from './icon-button.js';
import styles from './notice.module.css';

type NoticeProps = {
  error: Error;
  onDismiss: () => void;
};

/** Explains a change that failed, above content that is still there. */
export function Notice({ error, onDismiss }: NoticeProps): ReactElement {
  const { focusDrive, messages } = useFilegrove();

  function dismiss(): void {
    focusDrive();
    onDismiss();
  }

  return (
    <div className={styles.notice}>
      <p role="alert">{describeError(error, messages)}</p>
      <IconButton icon={X} label={messages.dismiss} onPress={dismiss} />
    </div>
  );
}
