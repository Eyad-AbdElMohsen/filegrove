import { QueryClientProvider } from '@tanstack/react-query';
import { useMemo, useRef } from 'react';
import type { ReactElement, ReactNode } from 'react';
import { UNSAFE_PortalProvider as PortalProvider } from 'react-aria';
import { I18nProvider } from 'react-aria-components';
import { useApiClient } from '../../api/hooks/use-api-client.hook.js';
import { DIRECTIONS } from '../../i18n/constants/locales.constant.js';
import { createMessages } from '../../i18n/utilities/create-messages.utility.js';
import type { FilegroveChange } from '../../types/filegrove-change.type.js';
import type { FilegroveProps } from '../../types/filegrove-props.type.js';
import { FilegroveContext } from '../contexts/filegrove.context.js';
import { useLatestCallback } from '../hooks/use-latest-callback.hook.js';
import { useQueryClient } from '../hooks/use-query-client.hook.js';
import { describeFailure } from '../utilities/describe-failure.utility.js';
import styles from './filegrove-provider.module.css';

/** Gives one drive its own connection, cache, language and look. */
export function FilegroveProvider({
  apiUrl,
  getToken,
  locale = 'en',
  messages,
  theme = 'system',
  onChange,
  onError,
  searchUsers,
  sharePageUrl,
  children,
}: Partial<FilegroveProps> &
  Pick<FilegroveProps, 'apiUrl'> & { children: ReactNode }): ReactElement {
  const reportFailure = useLatestCallback((error: Error) => {
    if (error.name === 'AbortError') {
      // Stopped on purpose, such as when the drive goes away.
      return;
    }

    tellApp(() => onError?.(describeFailure(error)));
  });
  const reportChange = useLatestCallback((change: FilegroveChange) => {
    tellApp(() => onChange?.(change));
  });
  const queryClient = useQueryClient(reportFailure);
  const api = useApiClient(apiUrl, getToken);
  const searchLatestUsers = useLatestCallback(
    async (query: string, signal: AbortSignal) =>
      searchUsers?.(query, signal) ?? [],
  );
  const canSearchUsers = searchUsers !== undefined;
  const rootRef = useRef<HTMLDivElement>(null);
  const context = useMemo(
    () => ({
      api,
      focusDrive: () => rootRef.current?.focus(),
      messages: createMessages(locale, messages),
      reportChange,
      reportFailure,
      searchUsers: canSearchUsers ? searchLatestUsers : undefined,
      sharePageUrl,
    }),
    [
      api,
      canSearchUsers,
      locale,
      messages,
      reportChange,
      reportFailure,
      searchLatestUsers,
      sharePageUrl,
    ],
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

/** A mistake in the app shows in the console, and the drive goes on. */
function tellApp(callback: () => void): void {
  try {
    callback();
  } catch (appError) {
    window.reportError(appError);
  }
}
