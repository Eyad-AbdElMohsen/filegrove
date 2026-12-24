import { GripVertical } from 'lucide-react';
import type { ReactElement } from 'react';
import { Button, Cell, Row } from 'react-aria-components';
import type { Schemas } from '../../../api/types/api-client.type.js';
import { Checkbox } from '../../../common/components/checkbox.component.js';
import { useFilegrove } from '../../../common/hooks/use-filegrove.hook.js';
import type { NodeAction } from '../types/node-action.type.js';
import type { NodeColumn } from '../types/node-column.type.js';
import { getNodeActions } from '../utilities/get-node-actions.utility.js';
import { NodeMenu } from './node-menu.component.js';
import { NodeName } from './node-name.component.js';
import { NodeProperty } from './node-property.component.js';
import styles from './node-table.module.css';

export function NodeRow({
  columns,
  node,
  onAction,
  onOpen,
  userId,
}: {
  columns: NodeColumn[];
  node: Schemas['NodeViewResponseDto'];
  onAction: (
    action: NodeAction,
    nodes: Schemas['NodeViewResponseDto'][],
  ) => void;
  onOpen: (node: Schemas['NodeViewResponseDto']) => void;
  userId: string;
}): ReactElement {
  const { messages } = useFilegrove();

  return (
    <Row
      className={styles.row}
      id={node.id}
      onAction={
        getNodeActions([node]).includes('open')
          ? () => {
              onOpen(node);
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
      <Cell className={styles.menuCell}>
        {/* The mouse can drag the whole row. This is for the keyboard. */}
        <Button className={styles.dragHandle} slot="drag">
          <GripVertical />
        </Button>
        <NodeMenu
          label={messages.actionsLabel(node.name)}
          nodes={[node]}
          onAction={onAction}
        />
      </Cell>
    </Row>
  );
}
