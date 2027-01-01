import type { ReactElement } from 'react';
import { VisuallyHidden } from 'react-aria';
import { Column, TableHeader } from 'react-aria-components';
import { useFilegrove } from '../../../shared/hooks/use-filegrove.js';
import type { NodeColumn } from '../../../shared/types.js';
import { Checkbox } from '../../../shared/ui/checkbox.js';
import type { TableSizes } from '../utils/get-table-sizes.js';
import styles from './node-table.module.css';

type NodeTableHeaderProps = {
  columns: NodeColumn[];
  sizes: TableSizes;
};

/** The names of the columns, between the checkboxes and the menus. */
export function NodeTableHeader({
  columns,
  sizes,
}: NodeTableHeaderProps): ReactElement {
  const { messages } = useFilegrove();

  return (
    <TableHeader className={styles.header}>
      <Column
        className={styles.column}
        minWidth={sizes.checkboxColumn}
        width={sizes.checkboxColumn}
      >
        <Checkbox slot="selection" />
      </Column>
      {columns.map((column) => (
        <Column
          className={styles.column}
          id={column}
          width={sizes.columns[column]}
          isRowHeader={column === 'name'}
          key={column}
        >
          {messages.columns[column]}
        </Column>
      ))}
      <Column
        className={styles.column}
        minWidth={sizes.menuColumn}
        width={sizes.menuColumn}
      >
        <VisuallyHidden>{messages.columnOfActions}</VisuallyHidden>
      </Column>
    </TableHeader>
  );
}
