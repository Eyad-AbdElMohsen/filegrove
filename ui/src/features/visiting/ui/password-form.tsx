import { useState } from 'react';
import type { ReactElement } from 'react';
import { Form } from 'react-aria-components';
import { useFilegrove } from '../../../shared/hooks/use-filegrove.js';
import { useFocusKeeper } from '../../../shared/hooks/use-focus-keeper.js';
import { Button } from '../../../shared/ui/button.js';
import { ErrorText } from '../../../shared/ui/error-text.js';
import { Grove } from '../../../shared/ui/grove.js';
import { TextField } from '../../../shared/ui/text-field.js';
import styles from './password-form.module.css';

/** What core allows. */
const MAX_LENGTH = 128;

type PasswordFormProps = {
  error: Error | null;
  isPending: boolean;
  onSubmit: (password: string) => void;
};

/** Stands in for the item until the visitor knows the password. */
export function PasswordForm({
  error,
  isPending,
  onSubmit,
}: PasswordFormProps): ReactElement {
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
