import { Download } from 'lucide-react';
import type { ReactElement } from 'react';
import { Button } from 'react-aria-components';
import type { Schemas } from '../../../api/types/api-client.type.js';
import { IconButton } from '../../../common/components/icon-button.component.js';
import { useFilegrove } from '../../../common/hooks/use-filegrove.hook.js';
import { NodeIcon } from '../../drive/components/node-icon.component.js';
import { NodeProperty } from '../../drive/components/node-property.component.js';
import styles from './shared-row.module.css';

export function SharedRow({
  node,
  onDownload,
  onOpen,
}: {
  node: Schemas['PublicNodeResponseDto'];
  /** Leave it out where there is nothing to download. */
  onDownload: ((fileId: string) => void) | undefined;
  onOpen: (node: Schemas['PublicNodeResponseDto']) => void;
}): ReactElement {
  const { messages } = useFilegrove();

  return (
    <li className={styles.row}>
      <Button
        className={styles.item}
        onPress={() => {
          onOpen(node);
        }}
      >
        <NodeIcon mimeType={node.mimeType} type={node.type} />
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
