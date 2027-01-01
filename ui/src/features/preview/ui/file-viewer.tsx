import type { ReactElement } from 'react';
import type { PreviewKind } from '../types.js';
import styles from './file-viewer.module.css';

type FileViewerProps = {
  kind: PreviewKind;
  name: string;
  /** Frames do not tell, so this is only for images, videos and sound. */
  onError: () => void;
  url: string;
};

/** Shows a file with what the browser has for its kind. */
export function FileViewer({
  kind,
  name,
  onError,
  url,
}: FileViewerProps): ReactElement {
  switch (kind) {
    case 'image':
      return (
        <img alt={name} className={styles.media} onError={onError} src={url} />
      );

    case 'video':
      return (
        <video
          aria-label={name}
          className={styles.media}
          controls
          onError={onError}
          src={url}
        />
      );

    case 'audio':
      return <audio aria-label={name} controls onError={onError} src={url} />;

    case 'pdf':
      // The viewers of browsers do not work in a sandbox.
      return <iframe className={styles.page} src={url} title={name} />;

    case 'text':
      return (
        <iframe className={styles.page} sandbox="" src={url} title={name} />
      );
  }
}
