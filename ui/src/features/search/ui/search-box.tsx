import { Search, X } from 'lucide-react';
import { useRef } from 'react';
import type { ReactElement } from 'react';
import { Input, SearchField } from 'react-aria-components';
import { useFilegrove } from '../../../shared/hooks/use-filegrove.js';
import { Button } from '../../../shared/ui/button.js';
import { IconButton } from '../../../shared/ui/icon-button.js';
import { useSearchText } from '../hooks/use-search-text.js';
import styles from './search-box.module.css';

type SearchBoxProps = {
  onSearch: (search: string | undefined) => void;
  search: string | undefined;
};

/** The longest name that core allows. */
const MAX_LENGTH = 255;

/** Searches on Enter or with the button. An empty text goes back to where the search started. */
export function SearchBox({ onSearch, search }: SearchBoxProps): ReactElement {
  const { messages } = useFilegrove();
  const inputRef = useRef<HTMLInputElement>(null);
  const [text, setText] = useSearchText(search);
  const newSearch = text.trim() || undefined;
  const isNewSearch = newSearch !== undefined && newSearch !== search;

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
      {isNewSearch && (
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
