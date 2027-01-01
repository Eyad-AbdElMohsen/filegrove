import { useState } from 'react';
import type { OpenDialog } from '../types.js';

type OpenDialogState = {
  dialog: OpenDialog | null;
  ask: (dialog: OpenDialog) => void;
  closeDialog: () => void;
};

/** Which question about items is open. */
export function useOpenDialog(): OpenDialogState {
  const [dialog, setDialog] = useState<OpenDialog | null>(null);

  return {
    dialog,
    ask: setDialog,
    closeDialog: () => {
      setDialog(null);
    },
  };
}
