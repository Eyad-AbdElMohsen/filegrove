import type { ReactElement } from 'react';
import { FilegroveProvider } from './common/components/filegrove-provider.component.js';
import { Drive } from './features/drive/components/drive.component.js';
import type { FilegroveProps } from './types/filegrove-props.type.js';

/** The whole file drive of the user that `getToken` signs in. */
export function Filegrove(props: FilegroveProps): ReactElement {
  return (
    // Another core has other users and files, so nothing may be kept.
    <FilegroveProvider key={props.apiUrl} {...props}>
      <Drive
        location={props.location}
        onLocationChange={props.onLocationChange}
      />
    </FilegroveProvider>
  );
}
