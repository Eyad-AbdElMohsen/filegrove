import { useState } from 'react';
import type { ReactElement } from 'react';
import {
  ComboBox,
  Input,
  Label,
  ListBox,
  ListBoxItem,
  Popover,
  Text,
} from 'react-aria-components';
import { describeError } from '../../../i18n/utilities/describe-error.utility.js';
import { useFilegrove } from '../../../common/hooks/use-filegrove.hook.js';
import type { AppUser } from '../../../types/app-user.type.js';
import { useFoundUsers } from '../hooks/use-found-users.hook.js';
import styles from './person-picker.module.css';

/** Finds people of the app while the user types. */
export function PersonPicker({
  excludedIds,
  onPick,
}: {
  /** Whoever is in the list of members, where their role is changed. */
  excludedIds: string[];
  onPick: (person: AppUser) => void;
}): ReactElement {
  const { messages } = useFilegrove();
  const [text, setText] = useState('');
  const { error, people } = useFoundUsers(text);
  const newPeople = people?.filter(
    ({ externalId }) => !excludedIds.includes(externalId),
  );

  function describeEmptyList(): string {
    if (error) {
      return describeError(error, messages);
    }

    if (newPeople) {
      return messages.nobodyFound;
    }

    return text.trim() ? messages.loading : messages.addPerson;
  }

  return (
    <ComboBox
      allowsEmptyCollection
      autoFocus
      className={styles.picker}
      inputValue={text}
      items={newPeople ?? []}
      onChange={(externalId) => {
        const person = newPeople?.find(
          (person) => person.externalId === externalId,
        );

        if (person) {
          onPick(person);
        }
      }}
      onInputChange={setText}
    >
      <Label>{messages.addPerson}</Label>
      <Input className={styles.input} dir="auto" />
      <Popover className={styles.popover}>
        <ListBox<AppUser>
          className={styles.list}
          renderEmptyState={() => (
            <p className={styles.empty}>{describeEmptyList()}</p>
          )}
        >
          {({ details, externalId, name }) => (
            <ListBoxItem
              className={styles.person}
              id={externalId}
              textValue={name}
            >
              <Text slot="label">
                <bdi>{name}</bdi>
              </Text>
              {details && (
                <Text className={styles.details} slot="description">
                  <bdi>{details}</bdi>
                </Text>
              )}
            </ListBoxItem>
          )}
        </ListBox>
      </Popover>
    </ComboBox>
  );
}
