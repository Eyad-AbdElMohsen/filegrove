import type { FoundUser } from '@filegrove/sdk';
import type { ReactElement } from 'react';
import { ListBoxItem, Text } from 'react-aria-components';
import styles from './person-picker.module.css';

type FoundPersonProps = { person: FoundUser };

/** Someone that the search has found. */
export function FoundPerson({
  person: { details, id, name },
}: FoundPersonProps): ReactElement {
  return (
    <ListBoxItem className={styles.person} id={id} textValue={name}>
      <Text slot="label">
        <bdi>{name}</bdi>
      </Text>
      {details && (
        <Text className={styles.details} slot="description">
          <bdi>{details}</bdi>
        </Text>
      )}
    </ListBoxItem>
  );
}
