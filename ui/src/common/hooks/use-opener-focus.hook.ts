import { useLayoutEffect, useRef, useState } from 'react';
import type { RefObject } from 'react';

/**
 * For a part of a dialog that a button opens. Gives the focus back to the button
 * when the part goes away, or to the dialog when the button is gone too.
 */
export function useOpenerFocus<
  ElementType extends Element,
>(): RefObject<ElementType | null> {
  const ref = useRef<ElementType>(null);
  const [opener] = useState(() => document.activeElement);

  // The focus belongs to the page. The part is gone one frame later.
  useLayoutEffect(() => {
    const element = ref.current;
    const dialog = element?.closest('[role="dialog"]');

    return () => {
      const hadFocus = element?.contains(document.activeElement);

      requestAnimationFrame(() => {
        const target = opener?.isConnected ? opener : dialog;

        if (
          hadFocus &&
          !element?.isConnected &&
          target instanceof HTMLElement
        ) {
          target.focus();
        }
      });
    };
  }, [opener]);

  return ref;
}
