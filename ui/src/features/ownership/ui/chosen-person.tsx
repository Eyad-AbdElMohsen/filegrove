import type { FoundUser } from '@filegrove/sdk';
import type { ReactElement } from 'react';
import { useFilegrove } from '../../../shared/hooks/use-filegrove.js';
import { Button } from '../../../shared/ui/button.js';
import styles from './offer-dialog.module.css';

type ChosenPersonProps = {
  onChooseAgain: () => void;
  person: FoundUser;
};

/** Who gets the offer, and a way back to the search. */
export function ChosenPerson({
  onChooseAgain,
  person,
}: ChosenPersonProps): ReactElement {
  const { messages } = useFilegrove();

  return (
    <div className={styles.person}>
      <bdi className={styles.name}>{person.name}</bdi>
      {person.details && (
        <p>
          <bdi>{person.details}</bdi>
        </p>
      )}
      <Button autoFocus onPress={onChooseAgain} variant="quiet">
        {messages.chooseSomeoneElse}
      </Button>
    </div>
  );
}
