import { Size } from 'react-aria-components';
import type { GridLayoutOptions } from 'react-aria-components';
import { remToPixels } from '../../../shared/utils/rem-to-pixels.js';

/** How large the cards are. The grid fits as many in a row as it can. */
export function getCardSizes(): GridLayoutOptions {
  const height = remToPixels(12.5);
  const space = remToPixels(0.75);

  return {
    minItemSize: new Size(remToPixels(12), height),
    maxItemSize: new Size(remToPixels(17), height),
    minSpace: new Size(space, space),
    preserveAspectRatio: false,
  };
}
