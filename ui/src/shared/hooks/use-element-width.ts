import { useEffect, useRef, useState } from 'react';
import type { RefObject } from 'react';

/**
 * Follows the width of an element, for the few decisions that CSS cannot make.
 * The width is null until the element is on the page.
 */
export function useElementWidth<ElementType extends Element>(): {
  ref: RefObject<ElementType | null>;
  width: number | null;
} {
  const ref = useRef<ElementType>(null);
  const [width, setWidth] = useState<number | null>(null);

  // Only the browser knows the size of an element.
  useEffect(() => {
    if (!ref.current) {
      return;
    }

    const observer = new ResizeObserver(([entry]) => {
      setWidth(entry?.contentRect.width ?? null);
    });

    observer.observe(ref.current);

    return () => {
      observer.disconnect();
    };
  }, []);

  return { ref, width };
}
