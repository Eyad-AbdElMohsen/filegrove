import type { ReactElement } from 'react';
import { FilegroveFrame } from './common/components/filegrove-frame.component.js';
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
