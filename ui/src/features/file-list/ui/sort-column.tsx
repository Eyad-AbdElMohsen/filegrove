import { ChevronUp } from 'lucide-react';
import type { ReactElement } from 'react';
import { Column } from 'react-aria-components';
import { useFilegrove } from '../../../shared/hooks/use-filegrove.js';
import type { NodeColumn } from '../../../shared/types.js';
import type { TableSizes } from '../utils/get-table-sizes.js';
import styles from './node-table.module.css';

type SortColumnProps = { column: NodeColumn; sizes: TableSizes };

/** A column that the list can be sorted by. */
export function SortColumn({ column, sizes }: SortColumnProps): ReactElement {
  const { messages } = useFilegrove();

  return (
    <Column
      allowsSorting
      className={styles.sortColumn}
      id={column}
      width={sizes.columns[column]}
      isRowHeader={column === 'name'}
    >
      {({ sortDirection }) => (
        <>
          {messages.columns[column]}
          {sortDirection && (
            <ChevronUp
              className={styles.sortIcon}
              data-direction={sortDirection}
            />
          )}
        </>
      )}
    </Column>
  );
}
