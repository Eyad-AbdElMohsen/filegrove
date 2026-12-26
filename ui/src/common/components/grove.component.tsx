import type { ReactElement } from 'react';
import { TREE_SHAPES } from '../constants/tree-shapes.constant.js';
import type { Tree } from '../types/tree.type.js';
import styles from './grove.module.css';

/** From the back to the front. */
const TREES: Tree[] = [
  { depth: 'back', shape: 'poplar', size: 0.95, x: 62, y: 106 },
  { depth: 'back', shape: 'poplar', size: 1.12, x: 82, y: 105 },
  { depth: 'back', shape: 'poplar', size: 0.8, x: 100, y: 106 },
  { depth: 'back', shape: 'pine', size: 0.8, x: 196, y: 108 },
  { depth: 'middle', shape: 'pine', size: 1.05, x: 32, y: 116 },
  { depth: 'middle', shape: 'oak', size: 0.85, x: 124, y: 115 },
  { depth: 'front', shape: 'oak', size: 1.15, x: 168, y: 122 },
  { depth: 'front', shape: 'pine', size: 0.5, x: 66, y: 122 },
];

/** The trees of Filegrove, in the colour of the text around them. */
export function Grove(): ReactElement {
  return (
    <svg aria-hidden="true" className={styles.grove} viewBox="0 -4 224 136">
      <path
        className={styles.back}
        d="M0 114C40 100 78 98 112 104S186 108 224 102V132H0Z"
      />
      {TREES.map(({ depth, shape, size, x, y }) => {
        const { crown, shade, trunk } = TREE_SHAPES[shape];

        return (
          <g
            className={styles[depth]}
            key={x}
            transform={`translate(${String(x)} ${String(y)}) scale(${String(size)})`}
          >
            <path className={styles.shade} d={trunk} />
            <path d={crown} />
            <path className={styles.shade} d={shade} />
          </g>
        );
      })}
      <path
        className={styles.front}
        d="M0 122C34 114 70 116 104 120S178 122 224 114V132H0Z"
      />
    </svg>
  );
}
