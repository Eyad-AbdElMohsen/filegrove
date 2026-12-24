import { useLayoutEffect, useRef } from 'react';
import type { RefObject } from 'react';
import { useFilegrove } from './use-filegrove.hook.js';

/**
 * For an element that can go away by itself while the user is in it. Then its
 * dialog or the drive takes the focus, which the browser would lose.
 */
export function useFocusKeeper<
  ElementType extends Element,
>(): RefObject<ElementType | null> {
  const { focusDrive } = useFilegrove();
  const ref = useRef<ElementType>(null);

  // The focus belongs to the page. The element goes right after this effect,
  // but stays when React only runs the effect twice to find mistakes.
  useLayoutEffect(() => {
    const element = ref.current;
    const dialog = element?.closest<HTMLElement>('[role="dialog"]');

    return () => {
      if (element?.contains(document.activeElement)) {
        queueMicrotask(() => {
          if (element.isConnected) {
            return;
          }

          if (dialog?.isConnected) {
            dialog.focus();
          } else {
            focusDrive();
          }
        });
      }
    };
  }, [focusDrive]);

  return ref;
}
