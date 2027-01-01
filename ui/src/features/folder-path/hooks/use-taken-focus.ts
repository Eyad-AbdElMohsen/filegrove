import { useEffect, useRef } from 'react';
import type { RefObject } from 'react';

/** Moves the focus to the heading of a folder that the user has just opened. */
export function useTakenFocus(
  takesFocus: boolean,
  onFocusTaken: () => void,
): RefObject<HTMLHeadingElement | null> {
  const headingRef = useRef<HTMLHeadingElement>(null);

  // The row that opened this folder is gone, and the focus went with it.
  useEffect(() => {
    if (takesFocus) {
      headingRef.current?.focus();
      onFocusTaken();
    }
  }, [onFocusTaken, takesFocus]);

  return headingRef;
}
