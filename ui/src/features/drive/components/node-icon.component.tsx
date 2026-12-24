import {
  File,
  FileArchive,
  FileAudio,
  FileImage,
  FileText,
  FileVideo,
  Folder,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import type { ReactElement } from 'react';
import type { Schemas } from '../../../api/types/api-client.type.js';
import { useFilegrove } from '../../../common/hooks/use-filegrove.hook.js';
import styles from './node-icon.module.css';

const FILE_ICONS: [pattern: RegExp, icon: LucideIcon][] = [
  [/^image\//, FileImage],
  [/^video\//, FileVideo],
  [/^audio\//, FileAudio],
  [/^text\/|\/pdf$|document|msword/, FileText],
  [/zip|compressed|x-tar/, FileArchive],
];

export function NodeIcon({
  mimeType,
  type,
}: Pick<Schemas['NodeViewResponseDto'], 'mimeType' | 'type'>): ReactElement {
  const { messages } = useFilegrove();

  if (type === 'folder') {
    return (
      <Folder
        aria-label={messages.folder}
        className={styles.folder}
        role="img"
      />
    );
  }

  const Icon =
    FILE_ICONS.find(([pattern]) => pattern.test(mimeType ?? ''))?.[1] ?? File;

  return <Icon className={styles.file} />;
}
