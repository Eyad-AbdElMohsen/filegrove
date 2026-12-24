import type { ReactElement } from 'react';
import type { Schemas } from '../../../api/types/api-client.type.js';
import { NodeIcon } from './node-icon.component.js';
import styles from './node-name.module.css';
import { NodeProperty } from './node-property.component.js';

export function NodeName({
  hasDetails,
  node,
}: {
  hasDetails: boolean;
  node: Schemas['NodeViewResponseDto'];
}): ReactElement {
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
    </div>
  );
}
