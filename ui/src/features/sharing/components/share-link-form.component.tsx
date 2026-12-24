import { useState } from 'react';
import type { ReactElement } from 'react';
import { Form } from 'react-aria-components';
import type { Schemas } from '../../../api/types/api-client.type.js';
import { Checkbox } from '../../../common/components/checkbox.component.js';
import { DialogActions } from '../../../common/components/dialog-actions.component.js';
import { TextField } from '../../../common/components/text-field.component.js';
import { useFilegrove } from '../../../common/hooks/use-filegrove.hook.js';
import { useOpenerFocus } from '../../../common/hooks/use-opener-focus.hook.js';
import { useSaveShareLink } from '../hooks/use-save-share-link.hook.js';
import type { ShareLinkValues } from '../types/share-link-values.type.js';
import { toCalendarDay } from '../utilities/calendar-day.utility.js';
import { createShareLinkBody } from '../utilities/create-share-link-body.utility.js';
import styles from './share-link-form.module.css';

/** What core allows. */
const PASSWORD_LENGTH = { min: 4, max: 128 };

/** Creates a share link, or changes one. */
export function ShareLinkForm({
  link,
  nodeId,
  onClose,
}: {
  /** Null for a new one. */
  link: Schemas['ShareLinkResponseDto'] | null;
  nodeId: string;
  onClose: () => void;
}): ReactElement {
  const { messages } = useFilegrove();
  const saveLink = useSaveShareLink(nodeId, link?.id);
  const [firstValues] = useState(() => getValues(link));
  const [values, setValues] = useState(firstValues);
  const { allowDownload, lastDay, password } = values;
  const today = toCalendarDay(new Date());
  // The day of an old link can stay, even when it is over.
  const firstDay =
    firstValues.lastDay && firstValues.lastDay < today
      ? firstValues.lastDay
      : today;
  const ref = useOpenerFocus<HTMLFormElement>();

  const isPasswordKept = password === '' && link?.hasPassword === true;
  const isPasswordAllowed =
    password === null ||
    isPasswordKept ||
    password.length >= PASSWORD_LENGTH.min;
  const isDayAllowed =
    lastDay === null || lastDay === firstValues.lastDay || lastDay >= today;

  function change(newValues: Partial<ShareLinkValues>): void {
    setValues({ ...values, ...newValues });
  }

  return (
    <Form
      className={styles.form}
      ref={ref}
      onSubmit={(event) => {
        event.preventDefault();

        // Enter also gets here while the button is waiting.
        if (!saveLink.isPending && isPasswordAllowed && isDayAllowed) {
          const body = createShareLinkBody(values, link);

          if (Object.keys(body).length === 0) {
            onClose();
          } else {
            saveLink.mutate(body, { onSuccess: onClose });
          }
        }
      }}
    >
      <Checkbox
        autoFocus
        isSelected={allowDownload}
        label={messages.allowDownload}
        onChange={(isSelected) => {
          change({ allowDownload: isSelected });
        }}
      />
      {!allowDownload && <p>{messages.downloadsNote}</p>}
      <Checkbox
        isSelected={password !== null}
        label={messages.usePassword}
        onChange={(isSelected) => {
          change({ password: isSelected ? '' : null });
        }}
      />
      {password !== null && (
        // Readable, because the user has to tell it to others.
        <TextField
          autoComplete="off"
          errorText={messages.passwordTooShort(PASSWORD_LENGTH.min)}
          isInvalid={password !== '' && !isPasswordAllowed}
          label={link?.hasPassword ? messages.newPassword : messages.password}
          maxLength={PASSWORD_LENGTH.max}
          onChange={(text) => {
            change({ password: text });
          }}
          value={password}
        />
      )}
      <Checkbox
        isSelected={lastDay !== null}
        label={messages.useLastDay}
        onChange={(isSelected) => {
          change({ lastDay: isSelected ? today : null });
        }}
      />
      {lastDay !== null && (
        <TextField
          errorText={messages.dayIsOver}
          isInvalid={!isDayAllowed}
          label={messages.lastDay}
          min={firstDay}
          onChange={(day) => {
            change({ lastDay: day });
          }}
          type="date"
          value={lastDay}
        />
      )}
      <DialogActions
        error={saveLink.error}
        isConfirmDisabled={!isPasswordAllowed || !isDayAllowed}
        isPending={saveLink.isPending}
        label={link ? messages.save : messages.create}
        onCancel={onClose}
      />
    </Form>
  );
}

function getValues(
  link: Schemas['ShareLinkResponseDto'] | null,
): ShareLinkValues {
  return {
    allowDownload: link?.allowDownload ?? true,
    lastDay: link?.expiresAt ? toCalendarDay(new Date(link.expiresAt)) : null,
    password: link?.hasPassword ? '' : null,
  };
}
