import type { ReactElement } from 'react';
import { useFilegrove } from '../../../shared/hooks/use-filegrove.js';
import { Checkbox } from '../../../shared/ui/checkbox.js';
import { TextField } from '../../../shared/ui/text-field.js';
import type { ShareLinkValues } from '../types.js';

type LastDayFieldProps = {
  /** The first day that the user can choose. */
  firstDay: string;
  isAllowed: boolean;
  /** Null is for a link that always works. */
  lastDay: string | null;
  onChange: (values: Partial<ShareLinkValues>) => void;
  today: string;
};

/** Turns the end of a share link on, and sets it. */
export function LastDayField({
  firstDay,
  isAllowed,
  lastDay,
  onChange,
  today,
}: LastDayFieldProps): ReactElement {
  const { messages } = useFilegrove();

  return (
    <>
      <Checkbox
        isSelected={lastDay !== null}
        label={messages.useLastDay}
        onChange={(isSelected) => {
          onChange({ lastDay: isSelected ? today : null });
        }}
      />
      {lastDay !== null && (
        <TextField
          errorText={messages.dayIsOver}
          isInvalid={!isAllowed}
          label={messages.lastDay}
          min={firstDay}
          onChange={(newLastDay) => {
            onChange({ lastDay: newLastDay });
          }}
          type="date"
          value={lastDay}
        />
      )}
    </>
  );
}
