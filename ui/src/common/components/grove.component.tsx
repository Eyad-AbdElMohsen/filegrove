import type { ReactElement } from 'react';
import styles from './grove.module.css';

const LEAF = 'M0-58C26-34 30-10 0 0C-30-10-26-34 0-58Z';

/** From the back to the front. */
const TREES: { depth: 'back' | 'middle' | 'front'; size: number; x: number }[] =
  [
    { depth: 'back', size: 1.25, x: 46 },
    { depth: 'back', size: 1.45, x: 118 },
    { depth: 'back', size: 1.2, x: 184 },
    { depth: 'middle', size: 1.05, x: 82 },
    { depth: 'middle', size: 1.1, x: 154 },
    { depth: 'front', size: 0.75, x: 28 },
    { depth: 'front', size: 0.85, x: 112 },
    { depth: 'front', size: 0.7, x: 200 },
  ];

/** The trees of Filegrove, in the colour of the text around them. */
export function Grove(): ReactElement {
  return (
    <svg aria-hidden="true" className={styles.grove} viewBox="0 0 224 112">
      {TREES.map(({ depth, size, x }) => (
        <g
          className={styles[depth]}
          key={x}
          transform={`translate(${String(x)} 98) scale(${String(size)})`}
        >
          <path d={LEAF} />
          <path className={styles.trunk} d="M0-36V10" />
        </g>
      ))}
    </svg>
  );
}
