import type { ReactElement } from 'react';
import { isAccessLost } from '../../../api/utilities/is-access-lost.utility.js';
import { ErrorState } from '../../../common/components/error-state.component.js';
import { LoadingState } from '../../../common/components/loading-state.component.js';
import type { FilegroveSharedProps } from '../../../types/filegrove-shared-props.type.js';
import { useSharedItem } from '../hooks/use-shared-item.hook.js';
import type { SharedTarget } from '../types/shared-target.type.js';
import { PasswordForm } from './password-form.component.js';
import { SharedFile } from './shared-file.component.js';
import { SharedFolder } from './shared-folder.component.js';

/** What a link leads to, once the visitor may see it. */
export function SharedItemView({
  apiUrl,
  onOpenFolder,
  target,
}: Pick<FilegroveSharedProps, 'apiUrl' | 'onOpenFolder'> & {
  target: SharedTarget;
}): ReactElement {
  const { error, isPending, item, needsPassword, reader, retry, tryPassword } =
    useSharedItem(apiUrl, target);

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
    return error ? (
      <ErrorState error={error} onRetry={retry} />
    ) : (
      <LoadingState />
    );
  }

  return item.node.type === 'folder' ? (
    <SharedFolder
      allowDownload={item.allowDownload}
      // A share link only shows, also to people with an account.
      onOpenFolder={target.kind === 'node' ? onOpenFolder : undefined}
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
