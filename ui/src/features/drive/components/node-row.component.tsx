import type { ReactElement } from 'react';
import { Cell, Row } from 'react-aria-components';
import type { Schemas } from '../../../api/types/api-client.type.js';
import { Checkbox } from '../../../common/components/checkbox.component.js';
import type { NodeColumn } from '../types/node-column.type.js';
import { NodeName } from './node-name.component.js';
import { NodeProperty } from './node-property.component.js';
import styles from './node-table.module.css';

export function NodeRow({
  columns,
  node,
  onOpenFolder,
  userId,
}: {
  columns: NodeColumn[];
  node: Schemas['NodeViewResponseDto'];
  onOpenFolder: (folderId: string) => void;
  userId: string;
}): ReactElement {
  return (
    <Row
      className={styles.row}
      id={node.id}
      onAction={
        node.type === 'folder'
          ? () => {
              onOpenFolder(node.id);
            }
          : undefined
      }
      textValue={node.name}
    >
      <Cell className={styles.cell}>
        <Checkbox slot="selection" />
      </Cell>
      {columns.map((column) => (
        <Cell className={styles.cell} key={column}>
          {column === 'name' ? (
            <NodeName hasDetails={columns.length === 1} node={node} />
          ) : (
            <NodeProperty column={column} node={node} userId={userId} />
          )}
        </Cell>
      ))}
    </Row>
  );
}
