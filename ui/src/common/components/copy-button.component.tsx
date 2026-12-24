import { Check, Copy } from 'lucide-react';
import { useState } from 'react';
import type { ReactElement } from 'react';
import { useFilegrove } from '../hooks/use-filegrove.hook.js';
import { Button } from './button.component.js';
import { TextField } from './text-field.component.js';

/** Copies a link. Where the browser forbids that, the user can do it by hand. */
export function CopyButton({ link }: { link: string }): ReactElement {
  const { messages } = useFilegrove();
  const [state, setState] = useState<'new' | 'copied' | 'refused'>('new');

  async function copy(): Promise<void> {
    try {
      await navigator.clipboard.writeText(link);
      setState('copied');
    } catch {
      setState('refused');
    }
  }

  return state === 'refused' ? (
    <TextField
      autoFocus
      isReadOnly
      label={messages.copyByHand}
      onInputFocus={({ target }) => {
        target.select();
      }}
      value={link}
    />
  ) : (
    <Button
      icon={state === 'copied' ? Check : Copy}
      onPress={() => void copy()}
    >
      <span aria-live="polite">
        {state === 'copied' ? messages.copied : messages.copyLink}
      </span>
    </Button>
  );
}
