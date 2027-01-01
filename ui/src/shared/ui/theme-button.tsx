import { Moon, Sun } from 'lucide-react';
import type { ReactElement } from 'react';
import { useFilegrove } from '../hooks/use-filegrove.js';
import { IconButton } from './icon-button.js';

/** Switches between light and dark. It shows where the press leads. */
export function ThemeButton(): ReactElement {
  const { isDark, messages, toggleTheme } = useFilegrove();

  return (
    <IconButton
      icon={isDark ? Sun : Moon}
      label={isDark ? messages.useLightMode : messages.useDarkMode}
      onPress={toggleTheme}
    />
  );
}
