import { useState } from 'react';
import type { ReactElement } from 'react';
import { GridList, ListLayout, Virtualizer } from 'react-aria-components';
import { useFilegrove } from '../../../shared/hooks/use-filegrove.js';
import { remToPixels } from '../../../shared/utils/rem-to-pixels.js';
import type { UploadItem } from '../types.js';
import styles from './upload-panel.module.css';
import { UploadRow } from './upload-row.js';

type UploadRowsProps = { items: readonly UploadItem[] };

/** In rem. */
const ROW_HEIGHT = 3.5;

/** Every upload of the queue. Only the rows in view are on the page. */
export function UploadRows({ items }: UploadRowsProps): ReactElement {
  const { messages } = useFilegrove();
  const [layout] = useState(() => ({ rowHeight: remToPixels(ROW_HEIGHT) }));

  return (
    <Virtualizer layout={ListLayout} layoutOptions={layout}>
      <GridList
        aria-label={messages.uploadsLabel}
        className={styles.list}
        items={items}
      >
        {(item) => <UploadRow item={item} />}
      </GridList>
    </Virtualizer>
  );
}
