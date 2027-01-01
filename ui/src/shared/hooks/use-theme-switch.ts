import { useState, useSyncExternalStore } from 'react';
import { useLatestCallback } from './use-latest-callback.js';
import type { Theme } from '../types.js';

const DARK_SYSTEM = '(prefers-color-scheme: dark)';

export type ThemeSwitch = {
  theme: Theme;
  isDark: boolean;
  toggle: () => void;
};

/** The theme of the app, until the user picks the other one in the drive. */
export function useThemeSwitch(
  appTheme: Theme,
  onThemeChange: ((theme: 'light' | 'dark') => void) | undefined,
): ThemeSwitch {
  const [choice, setChoice] = useState<Theme | null>(null);
  const [lastAppTheme, setLastAppTheme] = useState(appTheme);
  const isDarkSystem = useSyncExternalStore(
    followSystem,
    () => readSystem()?.matches ?? false,
    () => false,
  );

  // A new theme from the app counts again.
  if (appTheme !== lastAppTheme) {
    setLastAppTheme(appTheme);
    setChoice(null);
  }

  const theme = choice ?? appTheme;
  const isDark = theme === 'system' ? isDarkSystem : theme === 'dark';
  const toggle = useLatestCallback(() => {
    const next = isDark ? 'light' : 'dark';

    setChoice(next);
    onThemeChange?.(next);
  });

  return { theme, isDark, toggle };
}

function followSystem(onChange: () => void): () => void {
  const query = readSystem();

  query?.addEventListener('change', onChange);

  return () => {
    query?.removeEventListener('change', onChange);
  };
}

/** Nothing where there is no way to ask, as in some test environments. */
function readSystem(): MediaQueryList | undefined {
  return 'matchMedia' in window ? window.matchMedia(DARK_SYSTEM) : undefined;
}
