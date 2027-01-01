import { useState } from 'react';

/** The text in the search box, which follows the search on screen. */
export function useSearchText(
  search: string | undefined,
): [text: string, setText: (text: string) => void] {
  const [text, setText] = useState(search ?? '');
  const [shownSearch, setShownSearch] = useState(search);

  // The search also starts and ends elsewhere, such as in the sidebar.
  if (search !== shownSearch) {
    setShownSearch(search);
    setText(search ?? '');
  }

  return [text, setText];
}
