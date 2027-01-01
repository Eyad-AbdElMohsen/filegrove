import type { FoundUser } from '@filegrove/sdk';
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
import { useFilegrove } from '../../../shared/hooks/use-filegrove.js';
import { describeError } from '../../../shared/utils/describe-error.js';
import { useFoundUsers } from '../hooks/use-found-users.js';
import styles from './person-picker.module.css';

type PersonPickerProps = {
  /** People who cannot be picked here. */
  excludedIds: string[];
  label: string;
  onPick: (person: FoundUser) => void;
};

/** Finds people of the app while the user types. */
export function PersonPicker({
  excludedIds,
  label,
  onPick,
}: PersonPickerProps): ReactElement {
  const { messages } = useFilegrove();
  const [text, setText] = useState('');
  const { error, people } = useFoundUsers(text);
  const newPeople = people?.filter(({ id }) => !excludedIds.includes(id));

  function describeEmptyList(): string {
    if (error) {
      return describeError(error, messages);
    }

    if (newPeople) {
      return messages.nobodyFound;
    }

    return text.trim() ? messages.loading : label;
  }

  return (
    <ComboBox
      allowsEmptyCollection
      autoFocus
      className={styles.picker}
      inputValue={text}
      items={newPeople ?? []}
      onChange={(id) => {
        const person = newPeople?.find((person) => person.id === id);

        if (person) {
          onPick(person);
        }
      }}
      onInputChange={setText}
    >
      <Label>{label}</Label>
      <Input className={styles.input} dir="auto" />
      <Popover className={styles.popover}>
        <ListBox<FoundUser>
          className={styles.list}
          renderEmptyState={() => (
            <p className={styles.empty}>{describeEmptyList()}</p>
          )}
        >
          {({ details, id, name }) => (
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
          )}
        </ListBox>
      </Popover>
    </ComboBox>
  );
}
