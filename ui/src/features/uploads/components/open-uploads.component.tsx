import { useId } from 'react';
import type { ReactElement } from 'react';
import { Button } from '../../../common/components/button.component.js';
import { useFilegrove } from '../../../common/hooks/use-filegrove.hook.js';
import { describeError } from '../../../i18n/utilities/describe-error.utility.js';
import { useAbortUpload } from '../hooks/use-abort-upload.hook.js';
import { useOpenUploads } from '../hooks/use-open-uploads.hook.js';
import { useUploadQueue } from '../hooks/use-upload-queue.hook.js';
import { OpenUploadRow } from './open-upload-row.component.js';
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
      {error && (
        <p className={styles.error} role="alert">
          {describeError(error, messages)}
        </p>
      )}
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
      {list.hasNextPage && (
        <Button
          isPending={list.isFetchingNextPage}
          onPress={() => void list.fetchNextPage()}
          variant="quiet"
        >
          {messages.showMore}
        </Button>
      )}
    </section>
  );
}
