import { useId } from 'react';
import type { ReactElement } from 'react';
import { useFilegrove } from '../../../shared/hooks/use-filegrove.js';
import { ErrorText } from '../../../shared/ui/error-text.js';
import { ShowMoreButton } from '../../../shared/ui/show-more-button.js';
import { useAbortUpload } from '../hooks/use-abort-upload.js';
import { useOpenUploads } from '../hooks/use-open-uploads.js';
import { useUploadQueue } from '../hooks/use-upload-queue.js';
import { OpenUploadRow } from './open-upload-row.js';
import styles from './open-uploads.module.css';

/** Uploads that ended with their page or run elsewhere, to free their space. */
export function OpenUploads(): ReactElement | null {
  const { messages } = useFilegrove();
  const headingId = useId();
  const queue = useUploadQueue();
  const list = useOpenUploads();
  const abortUpload = useAbortUpload();
  const error = abortUpload.error ?? list.error;
  // The panel shows those of this page.
  const uploads = list.data?.filter(({ id }) => !queue.hasUpload(id)) ?? [];

  function cancel(uploadId: string): void {
    if (queue.hasUpload(uploadId)) {
      // It started after the list was loaded, and the panel has it now.
      void list.refetch();
    } else if (!abortUpload.isPending) {
      // Disabling the button instead would lose the focus.
      abortUpload.mutate(uploadId);
    }
  }

  if (uploads.length === 0 && !error && !list.hasNextPage) {
    return null;
  }

  return (
    <section aria-labelledby={headingId} className={styles.uploads}>
      <h3 className={styles.heading} id={headingId}>
        {messages.openUploads}
      </h3>
      <p>{messages.openUploadsExplanation}</p>
      <ErrorText error={error} />
      <ul className={styles.list}>
        {uploads.map((upload) => (
          <OpenUploadRow
            key={upload.id}
            onCancel={() => {
              cancel(upload.id);
            }}
            upload={upload}
          />
        ))}
      </ul>
      {list.hasNextPage && <ShowMoreButton list={list} />}
    </section>
  );
}
