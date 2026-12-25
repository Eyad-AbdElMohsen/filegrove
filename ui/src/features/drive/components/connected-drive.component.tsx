import type { ReactElement } from 'react';
import { FilegroveFrame } from '../../../common/components/filegrove-frame.component.js';
import { useConnection } from '../../../connection/hooks/use-connection.hook.js';
import type { FilegroveProps } from '../../../types/filegrove-props.type.js';
import { UploadQueueProvider } from '../../uploads/components/upload-queue-provider.component.js';
import { Drive } from './drive.component.js';

/** A drive that starts anew, with an empty cache, for each connection. */
export function ConnectedDrive({
  location,
  onChange,
  onLocationChange,
  ...frameProps
}: Omit<FilegroveProps, 'credentials' | 'endpoint' | 'headers'>): ReactElement {
  return (
    <FilegroveFrame {...frameProps} key={useConnection().id}>
      <UploadQueueProvider>
        <Drive
          location={location}
          onChange={onChange}
          onLocationChange={onLocationChange}
        />
      </UploadQueueProvider>
    </FilegroveFrame>
  );
}
