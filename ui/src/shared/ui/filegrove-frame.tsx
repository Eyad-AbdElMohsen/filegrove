import { QueryClientProvider } from '@tanstack/react-query';
import { useMemo, useRef } from 'react';
import type { ReactElement, ReactNode } from 'react';
import { UNSAFE_PortalProvider as PortalProvider } from 'react-aria';
import { I18nProvider } from 'react-aria-components';
import { createMessages } from '../../messages/create-messages.js';
import { DIRECTIONS } from '../../messages/locales.js';
import { FilegroveContext } from '../hooks/use-filegrove.js';
import { useLatestCallback } from '../hooks/use-latest-callback.js';
import { useQueryClient } from '../hooks/use-query-client.js';
import type { FilegroveProps } from '../types.js';
import { callApp } from '../utils/call-app.js';
import { describeFailure } from '../utils/describe-failure.js';
import styles from './filegrove-frame.module.css';

type FilegroveFrameProps = Pick<
  FilegroveProps,
  'locale' | 'messages' | 'onError' | 'sharePageUrl' | 'theme'
> & { children: ReactNode };

/** Gives a drive, or a page for a link, its own cache, language and look. */
export function FilegroveFrame({
  children,
  locale = 'en',
  messages,
  onError,
  sharePageUrl,
  theme = 'system',
}: FilegroveFrameProps): ReactElement {
  const reportFailure = useLatestCallback((error: Error) => {
    const failure = describeFailure(error);

    // Both stop on purpose. The next user gets a new drive by itself.
    if (error.name !== 'AbortError' && failure.code !== 'USER_CHANGED') {
      callApp(() => onError?.(failure));
    }
  });
  const queryClient = useQueryClient(reportFailure);
  const rootRef = useRef<HTMLDivElement>(null);
  const context = useMemo(
    () => ({
      focusDrive: () => rootRef.current?.focus(),
      messages: createMessages(locale, messages),
      reportFailure,
      sharePageUrl,
    }),
    [locale, messages, reportFailure, sharePageUrl],
  );

  return (
    <FilegroveContext value={context}>
      <QueryClientProvider client={queryClient}>
        <I18nProvider locale={locale}>
          <div
            className={styles.root}
            data-theme={theme}
            dir={DIRECTIONS[locale]}
            lang={locale}
            ref={rootRef}
            tabIndex={-1}
          >
            {/* Menus and dialogs keep the look and direction of the drive. */}
            <PortalProvider getContainer={() => rootRef.current}>
              {children}
            </PortalProvider>
          </div>
        </I18nProvider>
      </QueryClientProvider>
    </FilegroveContext>
  );
}
