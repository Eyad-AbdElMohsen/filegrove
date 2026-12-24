import type { ReactElement } from 'react';
import { FilegroveProvider } from './common/components/filegrove-provider.component.js';
import { SharedPage } from './features/visiting/components/shared-page.component.js';
import type { FilegroveSharedProps } from './types/filegrove-shared-props.type.js';

/**
 * What a link shows, without an account. It reads `#node=<id>` or
 * `#share=<token>` from the address of the page.
 */
export function FilegroveShared({
  apiUrl,
  locale,
  messages,
  onError,
  onOpenFolder,
  theme,
}: FilegroveSharedProps): ReactElement {
  return (
    // Only these, so the token of a user never gets to a public page.
    <FilegroveProvider
      apiUrl={apiUrl}
      key={apiUrl}
      locale={locale}
      messages={messages}
      onError={onError}
      theme={theme}
    >
      <SharedPage onOpenFolder={onOpenFolder} />
    </FilegroveProvider>
  );
}
