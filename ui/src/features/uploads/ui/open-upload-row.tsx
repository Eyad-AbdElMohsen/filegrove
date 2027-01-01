import type { OpenUpload } from '@filegrove/sdk';
import { X } from 'lucide-react';
import type { ReactElement } from 'react';
import { useLocale } from 'react-aria-components';
import { useFilegrove } from '../../../shared/hooks/use-filegrove.js';
import { useFocusKeeper } from '../../../shared/hooks/use-focus-keeper.js';
import { IconButton } from '../../../shared/ui/icon-button.js';
import { formatFileSize } from '../../../shared/utils/format-file-size.js';
import styles from './open-upload-row.module.css';

type OpenUploadRowProps = {
  onCancel: () => void;
  upload: OpenUpload;
};

export function OpenUploadRow({
  onCancel,
  upload: { fileName, sizeBytes },
}: OpenUploadRowProps): ReactElement {
  const { messages } = useFilegrove();
  const { locale } = useLocale();
  const focusKeeperRef = useFocusKeeper<HTMLLIElement>();

  return (
    <li className={styles.row} ref={focusKeeperRef}>
      <bdi className={styles.name}>{fileName}</bdi>
      <span>{formatFileSize(sizeBytes, locale)}</span>
      <IconButton
        icon={X}
        label={messages.cancelUpload(fileName)}
        onPress={onCancel}
      />
    </li>
  );
}
