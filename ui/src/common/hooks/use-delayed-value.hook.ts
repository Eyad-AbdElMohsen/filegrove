import { useEffect, useState } from 'react';

/** Follows a value once it has not changed for a while. */
export function useDelayedValue<Value>(
  value: Value,
  milliseconds: number,
): Value {
  const [delayedValue, setDelayedValue] = useState(value);

  // Time passes outside of React.
  useEffect(() => {
    const timer = setTimeout(() => {
      setDelayedValue(value);
    }, milliseconds);

    return () => {
      clearTimeout(timer);
    };
  }, [milliseconds, value]);

  return delayedValue;
}
