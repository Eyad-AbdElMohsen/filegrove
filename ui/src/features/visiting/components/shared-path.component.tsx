import { ChevronRight } from 'lucide-react';
import { useEffect, useRef } from 'react';
import type { ReactElement } from 'react';
import type { Schemas } from '../../../api/types/api-client.type.js';
import { Button } from '../../../common/components/button.component.js';
import { useFilegrove } from '../../../common/hooks/use-filegrove.hook.js';
import styles from './shared-path.module.css';

/** The way from the shared folder to the open one. */
export function SharedPath({
  folders,
  onOpen,
}: {
  folders: Schemas['PublicNodeResponseDto'][];
  /** Gets how many folders below the first one it is. */
  onOpen: (depth: number) => void;
}): ReactElement {
  const { messages } = useFilegrove();
  const headingRef = useRef<HTMLHeadingElement>(null);
  const shownDepth = useRef(folders.length);

  // What opened another folder is gone, and the focus of the page with it.
  useEffect(() => {
    if (shownDepth.current !== folders.length) {
      shownDepth.current = folders.length;
      headingRef.current?.focus();
    }
  }, [folders.length]);

  return (
    <nav aria-label={messages.breadcrumbsLabel}>
      <ol className={styles.path}>
        {folders.map(({ id, name }, depth) => (
          <li className={styles.step} key={id}>
            {depth < folders.length - 1 ? (
              <>
                <Button
                  onPress={() => {
                    onOpen(depth);
                  }}
                  variant="quiet"
                >
                  <bdi className={styles.name}>{name}</bdi>
                </Button>
                <ChevronRight className={styles.separator} />
              </>
            ) : (
              <h2 className={styles.current} ref={headingRef} tabIndex={-1}>
                <bdi className={styles.name}>{name}</bdi>
              </h2>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}
