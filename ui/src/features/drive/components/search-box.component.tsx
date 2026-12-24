import { Search, X } from 'lucide-react';
import { useState } from 'react';
import type { ReactElement } from 'react';
import { Input, SearchField } from 'react-aria-components';
import { IconButton } from '../../../common/components/icon-button.component.js';
import { useFilegrove } from '../../../common/hooks/use-filegrove.hook.js';
import styles from './search-box.module.css';

/** The longest name that core allows. */
const MAX_LENGTH = 255;

/** Searches on Enter. An empty text goes back to where the search started. */
export function SearchBox({
  onSearch,
  search,
}: {
  onSearch: (search: string | undefined) => void;
  search: string | undefined;
}): ReactElement {
  const { messages } = useFilegrove();
  const [text, setText] = useState(search ?? '');
  const [shownSearch, setShownSearch] = useState(search);

  // The search also starts and ends elsewhere, such as in the sidebar.
  if (search !== shownSearch) {
    setShownSearch(search);
    setText(search ?? '');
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
      onSubmit={() => {
        onSearch(text.trim() || undefined);
      }}
      value={text}
    >
      <Search className={styles.icon} />
      <Input className={styles.input} placeholder={messages.search} />
      {text !== '' && <IconButton icon={X} label={messages.clearSearch} />}
    </SearchField>
  );
}
