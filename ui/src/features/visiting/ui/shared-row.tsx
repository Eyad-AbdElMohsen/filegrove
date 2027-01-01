import type { PublicNode } from '@filegrove/sdk';
import { Download } from 'lucide-react';
import type { ReactElement } from 'react';
import { Button } from 'react-aria-components';
import { useFilegrove } from '../../../shared/hooks/use-filegrove.js';
import { IconButton } from '../../../shared/ui/icon-button.js';
import { NodeIcon, NodeProperty } from '../../items/index.js';
import styles from './shared-row.module.css';

type SharedRowProps = {
  node: PublicNode;
  /** Leave it out where there is nothing to download. */
  onDownload: ((fileId: string) => void) | undefined;
  onOpen: (node: PublicNode) => void;
};

export function SharedRow({
  node,
  onDownload,
  onOpen,
}: SharedRowProps): ReactElement {
  const { messages } = useFilegrove();

  return (
    <li className={styles.row}>
      <Button
        className={styles.item}
        onPress={() => {
          onOpen(node);
        }}
      >
        <NodeIcon mimeType={node.mimeType} name={node.name} type={node.type} />
        <span className={styles.lines}>
          <bdi className={styles.name}>{node.name}</bdi>
          <span className={styles.details}>
            <NodeProperty column="updatedAt" node={node} />
            {node.type === 'file' && <NodeProperty column="size" node={node} />}
          </span>
        </span>
      </Button>
      {onDownload && (
        <IconButton
          icon={Download}
          label={messages.downloadLabel(node.name)}
          onPress={() => {
            onDownload(node.id);
          }}
        />
      )}
    </li>
  );
}
