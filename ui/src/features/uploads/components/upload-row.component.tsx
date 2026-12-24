import type { ReactElement } from 'react';
import { GridListItem } from 'react-aria-components';
import type { UploadItem } from '../types/upload-item.type.js';
import { UploadActions } from './upload-actions.component.js';
import { UploadProgressBar } from './upload-progress-bar.component.js';
import styles from './upload-row.module.css';
import { UploadState } from './upload-state.component.js';

export function UploadRow({ item }: { item: UploadItem }): ReactElement {
  const { fileName, id, sentBytes, sizeBytes, status } = item;

  return (
    <GridListItem className={styles.row} id={id} textValue={fileName}>
      <div className={styles.details}>
        <bdi className={styles.name}>{fileName}</bdi>
        <UploadState item={item} />
        {(status === 'sending' || status === 'paused') && (
          <UploadProgressBar
            label={fileName}
            percent={sizeBytes === 0 ? 0 : (sentBytes / sizeBytes) * 100}
          />
        )}
      </div>
      {/* While core puts the file together, it is too late to stop. */}
      {status !== 'finishing' && status !== 'done' && (
        <UploadActions item={item} />
      )}
    </GridListItem>
  );
}
