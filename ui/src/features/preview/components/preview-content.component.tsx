import { useState } from 'react';
import type { ReactElement } from 'react';
import { FilegroveApiError } from '../../../api/errors/filegrove-api.error.js';
import { ErrorState } from '../../../common/components/error-state.component.js';
import { LoadingState } from '../../../common/components/loading-state.component.js';
import { useFilegrove } from '../../../common/hooks/use-filegrove.hook.js';
import type { GetPreviewUrl } from '../types/get-preview-url.type.js';
import type { PreviewFile } from '../types/preview-file.type.js';
import { usePreviewUrl } from '../hooks/use-preview-url.hook.js';
import { getPreviewKind } from '../utilities/get-preview-kind.utility.js';
import { FileViewer } from './file-viewer.component.js';

/** One file, or the reason why it is not on screen. */
export function PreviewContent({
  file,
  getUrl,
}: {
  file: PreviewFile;
  getUrl: GetPreviewUrl;
}): ReactElement {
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
        error={error ?? new FilegroveApiError('STORAGE_FAILED')}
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
