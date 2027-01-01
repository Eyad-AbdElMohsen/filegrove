import type { ReactElement } from 'react';
import styles from './grove.module.css';

/** How many blocks each column has, from left to right. */
const COLUMNS = [1, 2, 1, 2, 2, 3, 2, 3];
const COLUMNS_WITH_A_LEAF = [3, 7];
const STRONG_BLOCKS = ['0-2', '0-5', '1-5', '0-7'];
const STEP = 28;
const BLOCK = 24;
const GROUND = 140;

/** The plot of Filegrove: blocks in the colour of the text around them. */
export function Grove(): ReactElement {
  return (
    <svg aria-hidden="true" className={styles.grove} viewBox="-2 -12 224 156">
      {COLUMNS.map((height, column) => (
        <g
          key={column * STEP}
          transform={`translate(${String(column * STEP)})`}
        >
          {Array.from({ length: height }, (_, row) => (
            <rect
              className={getBlockClass(row, column)}
              height={BLOCK}
              key={row}
              rx="4"
              width={BLOCK}
              y={GROUND - BLOCK - row * STEP}
            />
          ))}
          {COLUMNS_WITH_A_LEAF.includes(column) && (
            <path
              className={styles.leaf}
              d="M0 45V24C0 11 11 0 24 0V21C24 34 13 45 0 45Z"
              transform={`translate(0 ${String(GROUND - height * STEP - 45)})`}
            />
          )}
        </g>
      ))}
    </svg>
  );
}

function getBlockClass(row: number, column: number): string | undefined {
  const isStrong = STRONG_BLOCKS.includes(`${String(row)}-${String(column)}`);

  return isStrong ? styles.strong : styles.block;
}
