import type { ReactElement } from 'react';
import { ProgressBar } from 'react-aria-components';
import styles from './upload-progress-bar.module.css';

export function UploadProgressBar({
  label,
  percent,
}: {
  label: string;
  percent: number;
}): ReactElement {
  return (
    <ProgressBar aria-label={label} className={styles.track} value={percent}>
      <div
        className={styles.fill}
        style={{ inlineSize: `${String(percent)}%` }}
      />
    </ProgressBar>
  );
}
