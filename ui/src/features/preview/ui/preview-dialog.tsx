import { useState } from 'react';
import type { ReactElement } from 'react';
import { Dialog, Modal, ModalOverlay } from 'react-aria-components';
import { useFocusReturn } from '../../../shared/hooks/use-focus-return.js';
import { Notice } from '../../../shared/ui/notice.js';
import { usePreviewSteps } from '../hooks/use-preview-steps.js';
import type { GetPreviewUrl, OpenPreview } from '../types.js';
import { PreviewContent } from './preview-content.js';
import styles from './preview-dialog.module.css';
import { PreviewHeader } from './preview-header.js';
import { StepButton } from './step-button.js';

type PreviewDialogProps = OpenPreview & {
  onClose: () => void;
  getUrl: GetPreviewUrl;
  /** Leave it out where downloads are not allowed. */
  onDownload?: (fileId: string) => Promise<void>;
};

/** Shows files over the whole page, one after another. */
export function PreviewDialog({
  files,
  firstFileId,
  getUrl,
  onClose,
  onDownload,
}: PreviewDialogProps): ReactElement | null {
  const [downloadError, setDownloadError] = useState<Error | null>(null);
  const { changeFileByKey, file, showNextFile, showPreviousFile } =
    usePreviewSteps({ files, firstFileId }, dismissError);
  const canStep = files.length > 1;

  useFocusReturn();

  if (!file) {
    return null;
  }

  function dismissError(): void {
    setDownloadError(null);
  }

  function download(fileId: string): void {
    dismissError();
    onDownload?.(fileId).catch(setDownloadError);
  }

  return (
    <ModalOverlay className={styles.overlay} isOpen onOpenChange={onClose}>
      <Modal className={styles.modal}>
        <Dialog className={styles.dialog}>
          <div className={styles.layout} onKeyDown={changeFileByKey}>
            <PreviewHeader
              file={file}
              onClose={onClose}
              onDownload={onDownload && download}
            />
            {downloadError && (
              <Notice error={downloadError} onDismiss={dismissError} />
            )}
            <div className={styles.body}>
              {canStep && (
                <StepButton onPress={showPreviousFile} to="previous" />
              )}
              <div className={styles.content}>
                <PreviewContent file={file} getUrl={getUrl} key={file.id} />
              </div>
              {canStep && <StepButton onPress={showNextFile} to="next" />}
            </div>
          </div>
        </Dialog>
      </Modal>
    </ModalOverlay>
  );
}
