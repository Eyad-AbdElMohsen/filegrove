import type { NodeView } from '@filegrove/sdk';
import type { ReactElement } from 'react';
import { useFilegrove } from '../../../shared/hooks/use-filegrove.js';
import type { NodeKind } from '../types.js';
import { getNodeKind } from '../utils/get-node-kind.js';
import styles from './node-icon.module.css';
import {
  FOLDER_PICTURE,
  NODE_PICTURES,
  SHEET_PICTURE,
} from './node-pictures.js';

type NodeIconProps = Pick<NodeView, 'mimeType' | 'name' | 'type'> & {
  /** For a folder with something inside. */
  isFull?: boolean;
};

/** Only a folder has a name here. The name of a file already ends in its kind. */
export function NodeIcon(node: NodeIconProps): ReactElement {
  const { messages } = useFilegrove();
  const kind = getNodeKind(node);
  const label =
    kind === 'folder'
      ? { 'aria-label': messages.folder, role: 'img' }
      : { 'aria-hidden': true };

  return (
    <svg
      {...label}
      className={styles.icon}
      data-full={node.isFull ? true : undefined}
      data-kind={kind}
      viewBox="0 0 48 48"
    >
      {kind === 'folder' ? (
        <FolderShape isFull={node.isFull === true} />
      ) : (
        <FileShape kind={kind} />
      )}
    </svg>
  );
}

function FolderShape({ isFull }: { isFull: boolean }): ReactElement {
  return (
    <>
      <path className={styles.back} d={FOLDER_PICTURE.back} />
      {isFull && (
        <>
          <path className={styles.sheet} d={FOLDER_PICTURE.sheetBehind} />
          <path className={styles.paper} d={FOLDER_PICTURE.sheet} />
          <path className={styles.accentFill} d={FOLDER_PICTURE.leaf} />
        </>
      )}
      <path d={FOLDER_PICTURE.front} />
    </>
  );
}

type FileShapeProps = { kind: Exclude<NodeKind, 'folder'> };

function FileShape({ kind }: FileShapeProps): ReactElement {
  const { accentFill, accentLine, fill, line } = NODE_PICTURES[kind];

  return (
    <>
      <path d={SHEET_PICTURE.body} />
      <path className={styles.leaf} d={SHEET_PICTURE.leaf} />
      <path className={styles.fill} d={fill} />
      <path className={styles.line} d={line} />
      <path className={styles.accentFill} d={accentFill} />
      <path className={styles.accentLine} d={accentLine} />
    </>
  );
}
