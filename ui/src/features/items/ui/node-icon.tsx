import type { NodeView } from '@filegrove/sdk';
import type { ReactElement } from 'react';
import { useFilegrove } from '../../../shared/hooks/use-filegrove.js';
import { getNodeKind } from '../utils/get-node-kind.js';
import styles from './node-icon.module.css';
import { NODE_PICTURES } from './node-pictures.js';

type NodeIconProps = Pick<NodeView, 'mimeType' | 'type'>;

/** Only a folder has a name here. The name of a file already ends in its kind. */
export function NodeIcon(node: NodeIconProps): ReactElement {
  const { messages } = useFilegrove();
  const kind = getNodeKind(node);
  const { body, detail, shade } = NODE_PICTURES[kind];
  const label =
    kind === 'folder'
      ? { 'aria-label': messages.folder, role: 'img' }
      : { 'aria-hidden': true };

  return (
    <svg
      {...label}
      className={styles.icon}
      data-kind={kind}
      viewBox="0 0 24 24"
    >
      {kind === 'folder' || kind === 'archive' ? (
        <>
          <path className={styles.shade} d={shade} />
          <path d={body} />
        </>
      ) : (
        <>
          <path d={body} fillRule="evenodd" />
          <path className={styles.shade} d={shade} />
        </>
      )}
      <path className={styles.detail} d={detail} fillRule="evenodd" />
    </svg>
  );
}
