import { useEffect, useRef, useState } from 'react';
import type { RefObject } from 'react';
import { useLatestCallback } from './use-latest-callback.js';

type AnimatedClose<Panel> = {
  panelRef: RefObject<Panel | null>;
  isClosing: boolean;
  close: () => void;
};

/**
 * Keeps a panel on the page until it has left. Give the panel the ref, and an
 * animation while it is closing. Without one it closes at once.
 */
export function useAnimatedClose<Panel extends HTMLElement>(
  onClose: () => void,
): AnimatedClose<Panel> {
  const panelRef = useRef<Panel>(null);
  const [isClosing, setIsClosing] = useState(false);
  const finish = useLatestCallback(onClose);

  useEffect(() => {
    if (!isClosing) {
      return undefined;
    }

    let isCurrent = true;
    const panel = panelRef.current;
    // Some test environments know nothing of animations.
    const animations =
      panel && 'getAnimations' in panel ? panel.getAnimations() : [];

    if (animations.length === 0) {
      finish();

      return undefined;
    }

    void Promise.allSettled(animations.map(({ finished }) => finished)).then(
      () => {
        if (isCurrent) {
          finish();
        }
      },
    );

    return () => {
      isCurrent = false;
    };
  }, [isClosing, finish]);

  return {
    panelRef,
    isClosing,
    close: () => {
      setIsClosing(true);
    },
  };
}
