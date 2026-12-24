import { X } from 'lucide-react';
import type { ReactElement } from 'react';
import { useLocale } from 'react-aria-components';
import type { Schemas } from '../../../api/types/api-client.type.js';
import { IconButton } from '../../../common/components/icon-button.component.js';
import { useFilegrove } from '../../../common/hooks/use-filegrove.hook.js';
import { useFocusKeeper } from '../../../common/hooks/use-focus-keeper.hook.js';
import { formatFileSize } from '../../../i18n/utilities/format-file-size.utility.js';
import styles from './open-upload-row.module.css';

export function OpenUploadRow({
  onCancel,
  upload: { fileName, sizeBytes },
}: {
  onCancel: () => void;
  upload: Schemas['OpenUploadResponseDto'];
}): ReactElement {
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
