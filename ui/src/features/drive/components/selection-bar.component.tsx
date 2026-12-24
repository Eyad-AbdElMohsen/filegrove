import type { ReactElement } from 'react';
import { Button } from '../../../common/components/button.component.js';
import { useFilegrove } from '../../../common/hooks/use-filegrove.hook.js';
import styles from './selection-bar.module.css';

export function SelectionBar({
  count,
  onClear,
}: {
  count: number;
  onClear: () => void;
}): ReactElement {
  const { focusDrive, messages } = useFilegrove();

  function clear(): void {
    focusDrive();
    onClear();
  }

  return (
    <div className={styles.bar}>
      <span>{messages.selectedCount(count)}</span>
      <Button isQuiet onPress={clear}>
        {messages.clearSelection}
      </Button>
    </div>
  );
}
