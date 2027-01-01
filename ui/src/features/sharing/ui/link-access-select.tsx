import type { LinkAccess, ShareInput } from '@filegrove/sdk';
import type { ReactElement } from 'react';
import { useFilegrove } from '../../../shared/hooks/use-filegrove.js';
import { Select } from '../../../shared/ui/select.js';

type LinkAccessSelectProps = {
  access: LinkAccess;
  isFolder: boolean;
  /** A folder above already opens the item. */
  isOpenAbove: boolean;
  /** Gets null when the link is turned off. */
  onChange: (role: ShareInput['role'] | null) => void;
};

/** What anyone with the link may do. */
export function LinkAccessSelect({
  access,
  isFolder,
  isOpenAbove,
  onChange,
}: LinkAccessSelectProps): ReactElement {
  const { messages, sharePageUrl } = useFilegrove();
  const role = access.role === 'owner' ? 'editor' : (access.role ?? 'off');
  // Only a page of the app can lead editors to their drive, and the drive only
  // shows folders.
  const canOpenToEditors = sharePageUrl !== undefined && isFolder;
  const options = [
    {
      label: isOpenAbove ? messages.sameAsFolder : messages.linkOff,
      value: 'off' as const,
    },
    { label: messages.roles.viewer, value: 'viewer' as const },
    { label: messages.roles.editor, value: 'editor' as const },
  ];

  return (
    <Select
      label={messages.anyoneWithLink}
      onChange={(newRole) => {
        onChange(newRole === 'off' ? null : newRole);
      }}
      options={options.filter(
        ({ value }) => value !== 'editor' || value === role || canOpenToEditors,
      )}
      value={role}
    />
  );
}
