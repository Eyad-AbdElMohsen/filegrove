import { Search, X } from 'lucide-react';
import { useRef, useState } from 'react';
import type { ReactElement } from 'react';
import { Input, SearchField } from 'react-aria-components';
import { useFilegrove } from '../../../shared/hooks/use-filegrove.js';
import { Button } from '../../../shared/ui/button.js';
import { IconButton } from '../../../shared/ui/icon-button.js';
import styles from './search-box.module.css';

/** The longest name that core allows. */
const MAX_LENGTH = 255;

type SearchBoxProps = {
  onSearch: (search: string | undefined) => void;
  search: string | undefined;
};

/** Searches on Enter or with the button. An empty text goes back to where the search started. */
export function SearchBox({ onSearch, search }: SearchBoxProps): ReactElement {
  const { messages } = useFilegrove();
  const inputRef = useRef<HTMLInputElement>(null);
  const [text, setText] = useState(search ?? '');
  const [shownSearch, setShownSearch] = useState(search);

  // The search also starts and ends elsewhere, such as in the sidebar.
  if (search !== shownSearch) {
    setShownSearch(search);
    setText(search ?? '');
  }

  const newSearch = text.trim() || undefined;

  function submit(): void {
    onSearch(newSearch);
  }

  return (
    <SearchField
      aria-label={messages.search}
      className={styles.field}
      maxLength={MAX_LENGTH}
      onChange={setText}
      onClear={() => {
        onSearch(undefined);
      }}
      onSubmit={submit}
      value={text}
    >
      <Search className={styles.icon} />
      <Input
        className={styles.input}
        placeholder={messages.search}
        ref={inputRef}
      />
      {newSearch !== undefined && newSearch !== search && (
        <Button
          onPress={() => {
            // The button goes away.
            inputRef.current?.focus();
            submit();
          }}
          // The other one is the button that React Aria clears the field with.
          slot={null}
          variant="primary"
        >
          {messages.startSearch}
        </Button>
      )}
      {(text !== '' || search) && (
        <IconButton icon={X} label={messages.clearSearch} />
      )}
    </SearchField>
  );
}
