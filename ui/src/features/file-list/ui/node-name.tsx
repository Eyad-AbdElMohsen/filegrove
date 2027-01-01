import type { NodeView } from '@filegrove/sdk';
import { Star } from 'lucide-react';
import type { ReactElement } from 'react';
import { useFilegrove } from '../../../shared/hooks/use-filegrove.js';
import { NodeIcon, NodeProperty } from '../../items/index.js';
import styles from './node-name.module.css';

type NodeNameProps = {
  hasDetails: boolean;
  node: NodeView;
};

export function NodeName({ hasDetails, node }: NodeNameProps): ReactElement {
  const { messages } = useFilegrove();

  return (
    <div className={styles.name}>
      <NodeIcon mimeType={node.mimeType} type={node.type} />
      <div className={styles.lines}>
        <bdi className={styles.text} title={node.name}>
          {node.name}
        </bdi>
        {hasDetails && (
          <span className={styles.details}>
            <NodeProperty column="updatedAt" node={node} />
            {node.type === 'file' && <NodeProperty column="size" node={node} />}
          </span>
        )}
      </div>
      {node.isStarred && (
        <Star
          aria-label={messages.isStarred}
          className={styles.star}
          role="img"
        />
      )}
    </div>
  );
}
