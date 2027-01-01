import type { ShareLink } from '@filegrove/sdk';
import type { ReactElement } from 'react';
import { Form } from 'react-aria-components';
import { useFilegrove } from '../../../shared/hooks/use-filegrove.js';
import { Checkbox } from '../../../shared/ui/checkbox.js';
import { DialogActions } from '../../../shared/ui/dialog-actions.js';
import { useOpenerFocus } from '../hooks/use-opener-focus.js';
import { useShareLinkForm } from '../hooks/use-share-link-form.js';
import { LastDayField } from './last-day-field.js';
import { PasswordField } from './password-field.js';
import styles from './share-link-form.module.css';

type ShareLinkFormProps = {
  /** Null for a new one. */
  link: ShareLink | null;
  nodeId: string;
  onClose: () => void;
};

/** Creates a share link, or changes one. */
export function ShareLinkForm({
  link,
  nodeId,
  onClose,
}: ShareLinkFormProps): ReactElement {
  const { messages } = useFilegrove();
  const form = useShareLinkForm({ link, nodeId, onClose });
  const { change, isDayAllowed, isPasswordAllowed, values } = form;
  const ref = useOpenerFocus<HTMLFormElement>();

  return (
    <Form
      className={styles.form}
      ref={ref}
      onSubmit={(event) => {
        event.preventDefault();
        form.submit();
      }}
    >
      <Checkbox
        autoFocus
        isSelected={values.allowDownload}
        label={messages.allowDownload}
        onChange={(allowDownload) => {
          change({ allowDownload });
        }}
      />
      {!values.allowDownload && <p>{messages.downloadsNote}</p>}
      <PasswordField
        hasOldPassword={link?.hasPassword ?? false}
        isAllowed={isPasswordAllowed}
        onChange={change}
        password={values.password}
      />
      <LastDayField
        firstDay={form.firstDay}
        isAllowed={isDayAllowed}
        lastDay={values.lastDay}
        onChange={change}
        today={form.today}
      />
      <DialogActions
        error={form.error}
        isConfirmDisabled={!isPasswordAllowed || !isDayAllowed}
        isPending={form.isPending}
        label={link ? messages.save : messages.create}
        onCancel={onClose}
      />
    </Form>
  );
}
