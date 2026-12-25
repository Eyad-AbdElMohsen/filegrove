import type { ReactElement } from 'react';
import { FilegroveShared } from '../../src/public.js';

const parameters = new URLSearchParams(window.location.search);

/** The public page of the app, where links lead. */
export function SharedPlayground(): ReactElement {
  const locale = parameters.get('locale') === 'ar' ? 'ar' : 'en';

  return (
    <div className="app">
      <header className="header">
        <strong>My app</strong>
      </header>
      <main className="content">
        <FilegroveShared
          apiUrl={FILEGROVE_URL}
          locale={locale}
          onOpenFolder={(folderId) => {
            window.location.assign(`/?locale=${locale}&folder=${folderId}`);
          }}
        />
      </main>
    </div>
  );
}
