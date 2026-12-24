import type { InfiniteQueryObserverResult } from '@tanstack/react-query';
import type { ReactElement } from 'react';
import { useFilegrove } from '../hooks/use-filegrove.hook.js';
import { useFocusKeeper } from '../hooks/use-focus-keeper.hook.js';
import { Button } from './button.component.js';

/** Loads the next page of a short list. It goes away with the last page. */
export function ShowMoreButton({
  list: { fetchNextPage, isFetchingNextPage },
}: {
  list: Pick<
    InfiniteQueryObserverResult,
    'fetchNextPage' | 'isFetchingNextPage'
  >;
}): ReactElement {
  const { messages } = useFilegrove();
  const ref = useFocusKeeper<HTMLButtonElement>();

  return (
    <Button
      isPending={isFetchingNextPage}
      // A refresh that is under way goes first, or old items would stay.
      onPress={() => void fetchNextPage({ cancelRefetch: false })}
      ref={ref}
      variant="quiet"
    >
      {messages.showMore}
    </Button>
  );
}
