import type { ReactElement } from 'react';
import { SharedPage } from './features/visiting/index.js';
import type { FilegroveSharedProps } from './shared/types.js';
import { FilegroveFrame } from './shared/ui/filegrove-frame.js';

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
    <FilegroveFrame
      key={apiUrl}
      locale={locale}
      messages={messages}
      onError={onError}
      theme={theme}
    >
      <SharedPage apiUrl={apiUrl} onOpenFolder={onOpenFolder} />
    </FilegroveFrame>
  );
}
