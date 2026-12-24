import { useLayoutEffect, useRef } from 'react';
import type { RefObject } from 'react';
import { useFilegrove } from './use-filegrove.hook.js';

/**
 * For an element that can go away by itself while the user is in it. Then the
 * drive takes the focus, which the browser would lose.
 */
export function useFocusKeeper<
  ElementType extends Element,
>(): RefObject<ElementType | null> {
  const { focusDrive } = useFilegrove();
  const ref = useRef<ElementType>(null);

  // The focus belongs to the page. After this effect, the element is gone.
  useLayoutEffect(() => {
    const element = ref.current;

    return () => {
      if (element?.contains(document.activeElement)) {
        focusDrive();
      }
    };
  }, [focusDrive]);

  return ref;
}
