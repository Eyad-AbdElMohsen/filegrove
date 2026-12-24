import { ChevronRight } from 'lucide-react';
import { useEffect, useRef } from 'react';
import type { ReactElement } from 'react';
import { Button } from '../../../common/components/button.component.js';
import { useFilegrove } from '../../../common/hooks/use-filegrove.hook.js';
import { useNodeDetails } from '../hooks/use-node-details.hook.js';
import styles from './breadcrumbs.module.css';

/** The way from the drive to the open folder. */
export function Breadcrumbs({
  folderId,
  isFocusedOnMount,
  onOpenFolder,
}: {
  folderId: string | null;
  isFocusedOnMount: boolean;
  onOpenFolder: (folderId: string | null) => void;
}): ReactElement {
  const { messages } = useFilegrove();
  const { data: folder, error, refetch } = useNodeDetails(folderId);
  const headingRef = useRef<HTMLHeadingElement>(null);

  // The row that opened this folder is gone, and the focus went with it.
  useEffect(() => {
    if (isFocusedOnMount) {
      headingRef.current?.focus();
    }
  }, [isFocusedOnMount]);

  const isRoot = folderId === null;
  const links = isRoot
    ? []
    : [{ id: null, name: messages.myFiles }, ...(folder?.ancestors ?? [])];

  return (
    <nav aria-label={messages.breadcrumbsLabel} className={styles.breadcrumbs}>
      <ol className={styles.path}>
        {links.map(({ id, name }) => (
          <li className={styles.step} key={id}>
            <Button
              isQuiet
              onPress={() => {
                onOpenFolder(id);
              }}
            >
              <bdi className={styles.name}>{name}</bdi>
            </Button>
            <ChevronRight className={styles.separator} />
          </li>
        ))}
        <li className={styles.step}>
          <h2 className={styles.current} ref={headingRef} tabIndex={-1}>
            <bdi className={styles.name}>
              {isRoot ? messages.myFiles : (folder?.name ?? messages.folder)}
            </bdi>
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
