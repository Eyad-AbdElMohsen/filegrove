import type { NodeView } from '@filegrove/sdk';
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
import { useFilegrove } from '../../../common/hooks/use-filegrove.hook.js';
import styles from './node-icon.module.css';

const FILE_KINDS: [pattern: RegExp, icon: LucideIcon, kind: string][] = [
  [/^image\//, FileImage, 'image'],
  [/^video\//, FileVideo, 'video'],
  [/^audio\//, FileAudio, 'audio'],
  [/^text\/|\/pdf$|document|msword/, FileText, 'document'],
  [/zip|compressed|x-tar/, FileArchive, 'archive'],
];

export function NodeIcon({
  mimeType,
  type,
}: Pick<NodeView, 'mimeType' | 'type'>): ReactElement {
  const { messages } = useFilegrove();

  if (type === 'folder') {
    return (
      <span aria-label={messages.folder} className={styles.folder} role="img">
        <Folder className={styles.icon} />
      </span>
    );
  }

  const [, Icon, kind] = FILE_KINDS.find(([pattern]) =>
    pattern.test(mimeType ?? ''),
  ) ?? [null, File];

  return (
    <span className={styles.file} data-kind={kind}>
      <Icon className={styles.icon} />
    </span>
  );
}
