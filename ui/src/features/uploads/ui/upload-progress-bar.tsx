import type { ReactElement } from 'react';
import { ProgressBar } from 'react-aria-components';
import styles from './upload-progress-bar.module.css';

type UploadProgressBarProps = {
  label: string;
  percent: number;
};

export function UploadProgressBar({
  label,
  percent,
}: UploadProgressBarProps): ReactElement {
  return (
    <ProgressBar aria-label={label} className={styles.track} value={percent}>
      <div
        className={styles.fill}
        style={{ inlineSize: `${String(percent)}%` }}
      />
    </ProgressBar>
  );
}
