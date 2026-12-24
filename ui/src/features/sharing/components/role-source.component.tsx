import type { ReactElement } from 'react';
import { useFilegrove } from '../../../common/hooks/use-filegrove.hook.js';
import { useNodeDetails } from '../../drive/hooks/use-node-details.hook.js';
import styles from './role-source.module.css';

/** Names the folder above that gives access. Shows nothing for the item itself. */
export function RoleSource({
  nodeId,
  sourceNodeId,
}: {
  nodeId: string;
  sourceNodeId: string | null;
}): ReactElement | null {
  const { messages } = useFilegrove();
  const { data: node } = useNodeDetails(nodeId);
  const folder = node?.ancestors.find(({ id }) => id === sourceNodeId);

  return sourceNodeId === nodeId ? null : (
    <p className={styles.source}>{messages.accessFrom(folder?.name)}</p>
  );
}
