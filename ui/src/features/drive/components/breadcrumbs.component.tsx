import { ChevronRight } from 'lucide-react';
import { useEffect, useRef } from 'react';
import type { ReactElement } from 'react';
import { Button } from '../../../common/components/button.component.js';
import { useFilegrove } from '../../../common/hooks/use-filegrove.hook.js';
import type { FilegroveLocation } from '../../../types/filegrove-location.type.js';
import { useNodeDetails } from '../hooks/use-node-details.hook.js';
import type { NodeDrag } from '../types/node-drag.type.js';
import { BreadcrumbLink } from './breadcrumb-link.component.js';
import styles from './breadcrumbs.module.css';

/** The way from the section to the open folder, or the title of a search. */
export function Breadcrumbs({
  drag,
  location: { folderId, search, section },
  onFocusTaken,
  onNavigate,
  takesFocus,
}: {
  /** Leave it out where nothing can be dropped. */
  drag?: NodeDrag;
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
            <BreadcrumbLink
              // Only the top of the own drive is a place for items.
              drag={
                id !== undefined || section === 'myFiles' ? drag : undefined
              }
              folderId={id ?? null}
              name={name}
              onPress={() => {
                onNavigate({ section, folderId: id });
              }}
            />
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
        <Button variant="quiet" onPress={() => void refetch()}>
          {messages.retryPath}
        </Button>
      )}
    </nav>
  );
}
