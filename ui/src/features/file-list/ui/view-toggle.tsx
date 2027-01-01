import { LayoutGrid, List } from 'lucide-react';
import type { ReactElement } from 'react';
import { ToggleButton, ToggleButtonGroup } from 'react-aria-components';
import { useFilegrove } from '../../../shared/hooks/use-filegrove.js';
import type { ViewMode } from '../types.js';
import styles from './view-toggle.module.css';

type ViewToggleProps = {
  mode: ViewMode;
  onChange: (mode: ViewMode) => void;
};

export function ViewToggle({ mode, onChange }: ViewToggleProps): ReactElement {
  const { messages } = useFilegrove();

  return (
    <ToggleButtonGroup
      aria-label={messages.viewLabel}
      className={styles.group}
      disallowEmptySelection
      onSelectionChange={(keys) => {
        onChange(keys.has('grid') ? 'grid' : 'list');
      }}
      selectedKeys={[mode]}
    >
      <ToggleButton
        aria-label={messages.listView}
        className={styles.button}
        id="list"
      >
        <List className={styles.icon} />
      </ToggleButton>
      <ToggleButton
        aria-label={messages.gridView}
        className={styles.button}
        id="grid"
      >
        <LayoutGrid className={styles.icon} />
      </ToggleButton>
    </ToggleButtonGroup>
  );
}
