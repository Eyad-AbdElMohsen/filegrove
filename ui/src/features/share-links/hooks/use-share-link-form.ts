import type { ShareLink } from '@filegrove/sdk';
import { useState } from 'react';
import type { ShareLinkValues } from '../types.js';
import { toCalendarDay } from '../utils/calendar-day.js';
import { checkShareLinkValues } from '../utils/check-share-link-values.js';
import { createShareLinkBody } from '../utils/create-share-link-body.js';
import { useSaveShareLink } from './use-save-share-link.js';

type ShareLinkFormOptions = {
  /** Null for a new one. */
  link: ShareLink | null;
  nodeId: string;
  onClose: () => void;
};

type ShareLinkForm = {
  change: (values: Partial<ShareLinkValues>) => void;
  error: Error | null;

  /** The first day that the user can choose. */
  firstDay: string;
  isDayAllowed: boolean;
  isPasswordAllowed: boolean;
  isPending: boolean;
  submit: () => void;
  today: string;
  values: ShareLinkValues;
};

/** What the user chooses for a share link, until it is saved. */
export function useShareLinkForm({
  link,
  nodeId,
  onClose,
}: ShareLinkFormOptions): ShareLinkForm {
  const saveLink = useSaveShareLink(nodeId, link?.id);
  const [firstValues] = useState(() => getValues(link));
  const [values, setValues] = useState(firstValues);
  const today = toCalendarDay(new Date());
  const { firstDay, isDayAllowed, isPasswordAllowed } = checkShareLinkValues(
    values,
    { firstValues, today },
  );

  function save(): void {
    const body = createShareLinkBody(values, link);

    if (Object.keys(body).length === 0) {
      onClose();
    } else {
      saveLink.mutate(body, { onSuccess: onClose });
    }
  }

  return {
    change: (newValues) => {
      setValues({ ...values, ...newValues });
    },
    error: saveLink.error,
    firstDay,
    isDayAllowed,
    isPasswordAllowed,
    isPending: saveLink.isPending,
    submit: () => {
      // Enter also gets here while the button is waiting.
      if (!saveLink.isPending && isPasswordAllowed && isDayAllowed) {
        save();
      }
    },
    today,
    values,
  };
}

function getValues(link: ShareLink | null): ShareLinkValues {
  return {
    allowDownload: link?.allowDownload ?? true,
    lastDay: link?.expiresAt ? toCalendarDay(new Date(link.expiresAt)) : null,
    password: link?.hasPassword ? '' : null,
  };
}
