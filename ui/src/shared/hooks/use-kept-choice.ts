import { useState } from 'react';
import { keepChoice, readChoice } from '../services/browser-memory.js';

/** State that is still there after a reload. */
export function useKeptChoice<Choice>(
  key: string,
  /** Anything can be in the memory, also from an older version. */
  parse: (kept: unknown) => Choice,
): [Choice, (choice: Choice) => void] {
  const [choice, setChoice] = useState(() => parse(readChoice(key)));

  return [
    choice,
    (newChoice) => {
      setChoice(newChoice);
      keepChoice(key, newChoice);
    },
  ];
}
