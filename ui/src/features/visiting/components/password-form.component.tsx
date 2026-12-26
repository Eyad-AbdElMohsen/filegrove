import { useState } from 'react';
import type { ReactElement } from 'react';
import { Form } from 'react-aria-components';
import { Button } from '../../../common/components/button.component.js';
import { ErrorText } from '../../../common/components/error-text.component.js';
import { Grove } from '../../../common/components/grove.component.js';
import { TextField } from '../../../common/components/text-field.component.js';
import { useFilegrove } from '../../../common/hooks/use-filegrove.hook.js';
import { useFocusKeeper } from '../../../common/hooks/use-focus-keeper.hook.js';
import styles from './password-form.module.css';

/** What core allows. */
const MAX_LENGTH = 128;

/** Stands in for the item until the visitor knows the password. */
export function PasswordForm({
  error,
  isPending,
  onSubmit,
}: {
  error: Error | null;
  isPending: boolean;
  onSubmit: (password: string) => void;
}): ReactElement {
  const { messages } = useFilegrove();
  const ref = useFocusKeeper<HTMLFormElement>();
  const [password, setPassword] = useState('');

  return (
    <Form
      className={styles.form}
      onSubmit={(event) => {
        event.preventDefault();

        // Enter also gets here while the button is waiting.
        if (password && !isPending) {
          onSubmit(password);
        }
      }}
      ref={ref}
    >
      <div className={styles.picture}>
        <Grove />
      </div>
      <h2 className={styles.title}>{messages.linkNeedsPassword}</h2>
      <TextField
        // The password is of the link, and not of an account to remember.
        autoComplete="off"
        autoFocus
        isInvalid={error !== null}
        label={messages.password}
        maxLength={MAX_LENGTH}
        onChange={setPassword}
        type="password"
        // Core decides, and the browser must let the next attempt through.
        validationBehavior="aria"
        value={password}
      />
      <ErrorText error={error} />
      <Button
        isDisabled={!password}
        isPending={isPending}
        type="submit"
        variant="primary"
      >
        {messages.openLink}
      </Button>
    </Form>
  );
}
