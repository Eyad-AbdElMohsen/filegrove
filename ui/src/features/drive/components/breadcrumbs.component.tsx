import { ChevronRight } from 'lucide-react';
import { useEffect, useRef } from 'react';
import type { ReactElement } from 'react';
import { Button } from '../../../common/components/button.component.js';
import { useFilegrove } from '../../../common/hooks/use-filegrove.hook.js';
import type { FilegroveLocation } from '../../../types/filegrove-location.type.js';
import { useNodeDetails } from '../hooks/use-node-details.hook.js';
import styles from './breadcrumbs.module.css';

/** The way from the section to the open folder, or the title of a search. */
export function Breadcrumbs({
  location: { folderId, search, section },
  onFocusTaken,
  onNavigate,
  takesFocus,
}: {
  location: FilegroveLocation;
  onFocusTaken: () => void;
  onNavigate: (location: FilegroveLocation) => void;
  takesFocus: boolean;
}): ReactElement {
  const { messages } = useFilegrove();
  const openFolderId = search ? undefined : folderId;
  const { data: folder, error, refetch } = useNodeDetails(openFolderId);
  const headingRef = useRef<HTMLHeadingElement>(null);

  // The row that opened this folder is gone, and the focus went with it.
  useEffect(() => {
    if (takesFocus) {
      headingRef.current?.focus();
      onFocusTaken();
    }
  }, [onFocusTaken, takesFocus]);

  const links = openFolderId
    ? [{ id: undefined, name: messages[section] }, ...(folder?.ancestors ?? [])]
    : [];

  function getTitle(): string {
    if (search) {
      return messages.searchResults(search);
    }

    return folderId ? (folder?.name ?? messages.folder) : messages[section];
  }

  return (
    <nav aria-label={messages.breadcrumbsLabel} className={styles.breadcrumbs}>
      <ol className={styles.path}>
        {links.map(({ id, name }) => (
          <li className={styles.step} key={id ?? section}>
            <Button
              isQuiet
              onPress={() => {
                onNavigate({ section, folderId: id });
              }}
            >
              <bdi className={styles.name}>{name}</bdi>
            </Button>
            <ChevronRight className={styles.separator} />
          </li>
        ))}
        <li className={styles.step}>
          <h2 className={styles.current} ref={headingRef} tabIndex={-1}>
            <bdi className={styles.name}>{getTitle()}</bdi>
          </h2>
        </li>
      </ol>
      {error && (
        <Button isQuiet onPress={() => void refetch()}>
          {messages.retryPath}
        </Button>
      )}
    </nav>
  );
}
