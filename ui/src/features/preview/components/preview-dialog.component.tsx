import { ChevronLeft, ChevronRight, Download, X } from 'lucide-react';
import { useState } from 'react';
import type { KeyboardEvent, ReactElement } from 'react';
import {
  Dialog,
  Heading,
  Modal,
  ModalOverlay,
  useLocale,
} from 'react-aria-components';
import { Button } from '../../../common/components/button.component.js';
import { IconButton } from '../../../common/components/icon-button.component.js';
import { Notice } from '../../../common/components/notice.component.js';
import { useFilegrove } from '../../../common/hooks/use-filegrove.hook.js';
import { useFocusReturn } from '../../../common/hooks/use-focus-return.hook.js';
import type { GetPreviewUrl } from '../types/get-preview-url.type.js';
import type { OpenPreview } from '../types/open-preview.type.js';
import { PreviewContent } from './preview-content.component.js';
import styles from './preview-dialog.module.css';

/** Shows files over the whole page, one after another. */
export function PreviewDialog({
  files,
  firstFileId,
  getUrl,
  onClose,
  onDownload,
}: OpenPreview & {
  onClose: () => void;
  getUrl: GetPreviewUrl;
  /** Leave it out where downloads are not allowed. */
  onDownload?: (fileId: string) => Promise<void>;
}): ReactElement | null {
  const { messages } = useFilegrove();
  const isLeftToRight = useLocale().direction === 'ltr';
  const [index, setIndex] = useState(() =>
    files.findIndex(({ id }) => id === firstFileId),
  );
  const [downloadError, setDownloadError] = useState<Error | null>(null);
  const file = files[index];
  useFocusReturn();

  if (!file) {
    return null;
  }

  /** Starts again after the last one, so no button has to go away. */
  function showFile(newIndex: number): void {
    setDownloadError(null);
    setIndex((newIndex + files.length) % files.length);
  }

  function changeFileByKey({ key, target }: KeyboardEvent): void {
    // Videos and sound use the arrow keys themselves.
    if (target instanceof HTMLMediaElement) {
      return;
    }

    if (key === (isLeftToRight ? 'ArrowRight' : 'ArrowLeft')) {
      showFile(index + 1);
    } else if (key === (isLeftToRight ? 'ArrowLeft' : 'ArrowRight')) {
      showFile(index - 1);
    }
  }

  function download(fileId: string): void {
    setDownloadError(null);
    onDownload?.(fileId).catch(setDownloadError);
  }

  return (
    <ModalOverlay className={styles.overlay} isOpen onOpenChange={onClose}>
      <Modal className={styles.modal}>
        <Dialog className={styles.dialog}>
          <div className={styles.layout} onKeyDown={changeFileByKey}>
            <div className={styles.header}>
              <Heading className={styles.title} slot="title">
                <bdi>{file.name}</bdi>
              </Heading>
              {onDownload && (
                <Button
                  icon={Download}
                  onPress={() => {
                    download(file.id);
                  }}
                >
                  {messages.actions.download}
                </Button>
              )}
              <IconButton icon={X} label={messages.close} onPress={onClose} />
            </div>
            {downloadError && (
              <Notice
                error={downloadError}
                onDismiss={() => {
                  setDownloadError(null);
                }}
              />
            )}
            <div className={styles.body}>
              {files.length > 1 && (
                <IconButton
                  icon={isLeftToRight ? ChevronLeft : ChevronRight}
                  label={messages.previousFile}
                  onPress={() => {
                    showFile(index - 1);
                  }}
                />
              )}
              <div className={styles.content}>
                <PreviewContent file={file} getUrl={getUrl} key={file.id} />
              </div>
              {files.length > 1 && (
                <IconButton
                  icon={isLeftToRight ? ChevronRight : ChevronLeft}
                  label={messages.nextFile}
                  onPress={() => {
                    showFile(index + 1);
                  }}
                />
              )}
            </div>
          </div>
        </Dialog>
      </Modal>
    </ModalOverlay>
  );
}
