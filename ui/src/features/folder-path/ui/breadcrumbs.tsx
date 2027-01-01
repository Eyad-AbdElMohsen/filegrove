import { ChevronRight } from 'lucide-react';
import type { ReactElement } from 'react';
import { useFilegrove } from '../../../shared/hooks/use-filegrove.js';
import type { FilegroveLocation } from '../../../shared/types.js';
import { Button } from '../../../shared/ui/button.js';
import type { NodeDrag } from '../../drag-drop/index.js';
import { useNodeDetails } from '../../items/index.js';
import { useTakenFocus } from '../hooks/use-taken-focus.js';
import { getPathTitle } from '../utils/get-path-title.js';
import { BreadcrumbLink } from './breadcrumb-link.js';
import styles from './breadcrumbs.module.css';

type BreadcrumbsProps = {
  /** Leave it out where nothing can be dropped. */
  drag?: NodeDrag;
  location: FilegroveLocation;
  onFocusTaken: () => void;
  onNavigate: (location: FilegroveLocation) => void;
  takesFocus: boolean;
};

/** The way from the section to the open folder, or the title of a search. */
export function Breadcrumbs({
  drag,
  location,
  onFocusTaken,
  onNavigate,
  takesFocus,
}: BreadcrumbsProps): ReactElement {
  const { messages } = useFilegrove();
  const { section } = location;
  const openFolderId = location.search ? undefined : location.folderId;
  const { data: folder, error, refetch } = useNodeDetails(openFolderId);
  const title = getPathTitle(location, folder?.name, messages);
  const headingRef = useTakenFocus(takesFocus, onFocusTaken);
  const links = openFolderId
    ? [{ id: undefined, name: messages[section] }, ...(folder?.ancestors ?? [])]
    : [];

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
            <bdi className={styles.name}>{title}</bdi>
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
