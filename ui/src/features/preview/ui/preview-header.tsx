import { Download, X } from 'lucide-react';
import type { ReactElement } from 'react';
import { Heading } from 'react-aria-components';
import { useFilegrove } from '../../../shared/hooks/use-filegrove.js';
import { Button } from '../../../shared/ui/button.js';
import { IconButton } from '../../../shared/ui/icon-button.js';
import type { PreviewFile } from '../types.js';
import styles from './preview-dialog.module.css';

type PreviewHeaderProps = {
  file: PreviewFile;
  onClose: () => void;
  /** Undefined where downloads are not allowed. */
  onDownload: ((fileId: string) => void) | undefined;
};

/** The name of the file on screen, and what the user can do with it. */
export function PreviewHeader({
  file,
  onClose,
  onDownload,
}: PreviewHeaderProps): ReactElement {
  const { messages } = useFilegrove();

  return (
    <div className={styles.header}>
      <Heading className={styles.title} slot="title">
        <bdi>{file.name}</bdi>
      </Heading>
      {onDownload && (
        <Button
          icon={Download}
          onPress={() => {
            onDownload(file.id);
          }}
        >
          {messages.actions.download}
        </Button>
      )}
      <IconButton icon={X} label={messages.close} onPress={onClose} />
    </div>
  );
}
