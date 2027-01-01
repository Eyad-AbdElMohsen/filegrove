import type { SharedLink } from '@filegrove/sdk';
import type { ReactElement } from 'react';
import type { FilegroveSharedProps } from '../../../shared/types.js';
import { ErrorState } from '../../../shared/ui/error-state.js';
import { LoadingState } from '../../../shared/ui/loading-state.js';
import { isAccessLost } from '../../../shared/utils/is-access-lost.js';
import { useSharedItem } from '../hooks/use-shared-item.js';
import { PasswordForm } from './password-form.js';
import { SharedFile } from './shared-file.js';
import { SharedFolder } from './shared-folder.js';

type SharedItemViewProps = Pick<
  FilegroveSharedProps,
  'apiUrl' | 'onOpenFolder'
> & {
  link: SharedLink;
};

type SharedItemStateProps = { error: Error | null; onRetry: () => void };

/** What a link leads to, once the visitor may see it. */
export function SharedItemView({
  apiUrl,
  link,
  onOpenFolder,
}: SharedItemViewProps): ReactElement {
  const { error, isPending, item, needsPassword, reader, retry, tryPassword } =
    useSharedItem(apiUrl, link);

  if (error && isAccessLost(error)) {
    return <ErrorState error={error} onRetry={retry} />;
  }

  if (needsPassword) {
    return (
      <PasswordForm
        error={isPending ? null : error}
        isPending={isPending}
        onSubmit={tryPassword}
      />
    );
  }

  if (!item) {
    return <SharedItemState error={error} onRetry={retry} />;
  }

  return item.node.type === 'folder' ? (
    <SharedFolder
      allowDownload={item.allowDownload}
      // A share link only shows, also to people with an account.
      onOpenFolder={link.nodeId !== undefined ? onOpenFolder : undefined}
      reader={reader}
      root={item.node}
    />
  ) : (
    <SharedFile
      allowDownload={item.allowDownload}
      file={item.node}
      reader={reader}
    />
  );
}

/** What is on screen before the item is. */
function SharedItemState({
  error,
  onRetry,
}: SharedItemStateProps): ReactElement {
  return error ? (
    <ErrorState error={error} onRetry={onRetry} />
  ) : (
    <LoadingState />
  );
}
