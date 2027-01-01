import { useState } from 'react';
import type { KeyboardEvent, PointerEvent } from 'react';
import { setInteractionModality } from 'react-aria-components';

type TouchInput = {
  /** To put on the element around the rows. */
  inputHandlers: {
    onKeyDownCapture: (event: KeyboardEvent) => void;
    onPointerDownCapture: (event: PointerEvent) => void;
  };
  isTouch: boolean;
};

/** Whether the last input was a touch, which selects and drags differently. */
export function useTouchInput(): TouchInput {
  const [isTouch, setIsTouch] = useState(false);

  return {
    inputHandlers: {
      onKeyDownCapture: (event) => {
        setIsTouch(false);
        scrollToFocusedRow(event);
      },
      onPointerDownCapture: ({ pointerType }) => {
        setIsTouch(pointerType === 'touch');
      },
    },
    isTouch,
  };
}

/**
 * React Aria scrolls to the focused row only after input from a keyboard, and
 * does not count shortcuts such as Control+End as that.
 */
function scrollToFocusedRow({ key }: KeyboardEvent): void {
  if (key === 'End' || key === 'Home') {
    setInteractionModality('keyboard');
  }
}
