import type { ReactElement } from 'react';
import { useFilegrove } from '../../../shared/hooks/use-filegrove.js';
import { Checkbox } from '../../../shared/ui/checkbox.js';
import { TextField } from '../../../shared/ui/text-field.js';
import { PASSWORD_LENGTH } from '../constants.js';
import type { ShareLinkValues } from '../types.js';

type PasswordFieldProps = {
  /** The link already has one, which an empty text keeps. */
  hasOldPassword: boolean;
  isAllowed: boolean;
  onChange: (values: Partial<ShareLinkValues>) => void;
  /** Null is for no password. */
  password: string | null;
};

/** Turns the password of a share link on, and sets it. */
export function PasswordField({
  hasOldPassword,
  isAllowed,
  onChange,
  password,
}: PasswordFieldProps): ReactElement {
  const { messages } = useFilegrove();

  return (
    <>
      <Checkbox
        isSelected={password !== null}
        label={messages.usePassword}
        onChange={(isSelected) => {
          onChange({ password: isSelected ? '' : null });
        }}
      />
      {password !== null && (
        // Readable, because the user has to tell it to others.
        <TextField
          autoComplete="off"
          errorText={messages.passwordTooShort(PASSWORD_LENGTH.min)}
          isInvalid={password !== '' && !isAllowed}
          label={hasOldPassword ? messages.newPassword : messages.password}
          maxLength={PASSWORD_LENGTH.max}
          onChange={(newPassword) => {
            onChange({ password: newPassword });
          }}
          value={password}
        />
      )}
    </>
  );
}
