import { X } from 'lucide-react';
import type { ReactElement } from 'react';
import { describeError } from '../../i18n/utilities/describe-error.utility.js';
import { useFilegrove } from '../hooks/use-filegrove.hook.js';
import { IconButton } from './icon-button.component.js';
import styles from './notice.module.css';

/** Explains a change that failed, above content that is still there. */
export function Notice({
  error,
  onDismiss,
}: {
  error: Error;
  onDismiss: () => void;
}): ReactElement {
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
