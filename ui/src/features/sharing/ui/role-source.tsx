import type { ReactElement } from 'react';
import { useFilegrove } from '../../../shared/hooks/use-filegrove.js';
import { useNodeDetails } from '../../items/index.js';
import styles from './role-source.module.css';

type RoleSourceProps = {
  nodeId: string;
  sourceNodeId: string | null;
};

/** Names the folder above that gives access. Shows nothing for the item itself. */
export function RoleSource({
  nodeId,
  sourceNodeId,
}: RoleSourceProps): ReactElement | null {
  const { messages } = useFilegrove();
  const { data: node } = useNodeDetails(nodeId);
  const folder = node?.ancestors.find(({ id }) => id === sourceNodeId);

  return sourceNodeId === nodeId ? null : (
    <p className={styles.source}>{messages.accessFrom(folder?.name)}</p>
  );
}
