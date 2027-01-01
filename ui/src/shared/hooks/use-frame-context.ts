import { useMemo } from 'react';
import type { RefObject } from 'react';
import { createMessages } from '../../messages/create-messages.js';
import type { Locale, Messages } from '../../messages/types.js';
import type { FilegroveContextValue } from './use-filegrove.js';
import type { ThemeSwitch } from './use-theme-switch.js';

type FrameOptions = {
  locale: Locale;
  look: ThemeSwitch;
  messages: Partial<Messages> | undefined;
  reportFailure: (error: Error) => void;
  rootRef: RefObject<HTMLDivElement | null>;
  sharePageUrl: string | undefined;
};

/** What the parts of a drive get from the element around them. */
export function useFrameContext({
  locale,
  look: { isDark, toggle },
  messages,
  reportFailure,
  rootRef,
  sharePageUrl,
}: FrameOptions): FilegroveContextValue {
  return useMemo(
    () => ({
      focusDrive: () => rootRef.current?.focus(),
      isDark,
      messages: createMessages(locale, messages),
      reportFailure,
      sharePageUrl,
      toggleTheme: toggle,
    }),
    [locale, isDark, toggle, messages, reportFailure, rootRef, sharePageUrl],
  );
}
