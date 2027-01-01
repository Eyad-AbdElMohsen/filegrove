import { FilegroveError } from '@filegrove/sdk';
import { useState } from 'react';
import type { ReactElement } from 'react';
import { useFilegrove } from '../../../shared/hooks/use-filegrove.js';
import { ErrorState } from '../../../shared/ui/error-state.js';
import { LoadingState } from '../../../shared/ui/loading-state.js';
import { usePreviewUrl } from '../hooks/use-preview-url.js';
import type { GetPreviewUrl, PreviewFile } from '../types.js';
import { getPreviewKind } from '../utils/get-preview-kind.js';
import { FileViewer } from './file-viewer.js';

type PreviewContentProps = {
  file: PreviewFile;
  getUrl: GetPreviewUrl;
};

/** One file, or the reason why it is not on screen. */
export function PreviewContent({
  file,
  getUrl,
}: PreviewContentProps): ReactElement {
  const { messages } = useFilegrove();
  const kind = getPreviewKind(file.mimeType);
  const {
    data: url,
    error,
    isFetching,
    refetch,
  } = usePreviewUrl(file.id, getUrl, kind !== null);
  const [isBroken, setIsBroken] = useState(false);

  if (!kind) {
    return <p>{messages.noPreview}</p>;
  }

  if (isFetching) {
    // Also while a new URL takes the place of one that failed.
    return <LoadingState />;
  }

  if (!url || isBroken) {
    return (
      <ErrorState
        error={error ?? new FilegroveError('STORAGE_FAILED')}
        onRetry={() => {
          setIsBroken(false);
          void refetch();
        }}
      />
    );
  }

  return (
    <FileViewer
      kind={kind}
      name={file.name}
      onError={() => {
        setIsBroken(true);
      }}
      url={url}
    />
  );
}
