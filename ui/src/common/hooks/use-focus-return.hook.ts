import { useEffect } from 'react';
import { useFilegrove } from './use-filegrove.hook.js';

/**
 * React Aria gives the focus back to the button that opened a dialog. When that
 * button is gone, such as with an item that moved away, the drive takes it.
 */
export function useFocusReturn(): void {
  const { focusDrive } = useFilegrove();

  // The focus belongs to the page. React Aria moves it one frame after closing.
  useEffect(
    () => () => {
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          if (document.activeElement === document.body) {
            focusDrive();
          }
        });
      });
    },
    [focusDrive],
  );
}
