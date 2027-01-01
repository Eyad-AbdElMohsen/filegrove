import type { ReactElement } from 'react';
import { useConnection } from '../../../shared/hooks/use-connection.js';
import type { FilegroveProps } from '../../../shared/types.js';
import { FilegroveFrame } from '../../../shared/ui/filegrove-frame.js';
import { ClipboardProvider } from '../../clipboard/index.js';
import { UploadQueueProvider } from '../../uploads/index.js';
import { Drive } from './drive.js';

type ConnectedDriveProps = Omit<
  FilegroveProps,
  'credentials' | 'endpoint' | 'headers'
>;

/** A drive that starts anew, with an empty cache, for each connection. */
export function ConnectedDrive({
  location,
  onChange,
  onLocationChange,
  ...frameProps
}: ConnectedDriveProps): ReactElement {
  return (
    <FilegroveFrame {...frameProps} key={useConnection().id}>
      <UploadQueueProvider>
        <ClipboardProvider>
          <Drive
            location={location}
            onChange={onChange}
            onLocationChange={onLocationChange}
          />
        </ClipboardProvider>
      </UploadQueueProvider>
    </FilegroveFrame>
  );
}
