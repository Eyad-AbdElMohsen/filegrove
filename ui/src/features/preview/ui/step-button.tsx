import { ChevronLeft, ChevronRight } from 'lucide-react';
import type { ReactElement } from 'react';
import { useLocale } from 'react-aria-components';
import { useFilegrove } from '../../../shared/hooks/use-filegrove.js';
import { IconButton } from '../../../shared/ui/icon-button.js';

type StepButtonProps = {
  onPress: () => void;
  to: 'next' | 'previous';
};

/** Goes to another file. The arrow points in the direction of the text. */
export function StepButton({ onPress, to }: StepButtonProps): ReactElement {
  const { messages } = useFilegrove();
  const isLeftToRight = useLocale().direction === 'ltr';
  const pointsRight = (to === 'next') === isLeftToRight;

  return (
    <IconButton
      icon={pointsRight ? ChevronRight : ChevronLeft}
      label={to === 'next' ? messages.nextFile : messages.previousFile}
      onPress={onPress}
    />
  );
}
