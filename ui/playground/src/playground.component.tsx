import { useState } from 'react';
import type { ReactElement } from 'react';
import { Filegrove } from '../../src/public.js';
import type { FilegroveLocation, Locale } from '../../src/public.js';

const parameters = new URLSearchParams(window.location.search);

/** A small app with a header of its own. Change it to try things out. */
export function Playground(): ReactElement {
  const [userName, setUserName] = useState(parameters.get('user') ?? 'mona');
  const [locale, setLocale] = useState<Locale>(
    parameters.get('locale') === 'ar' ? 'ar' : 'en',
  );

  const [location, setLocation] = useState<FilegroveLocation>(() => {
    const folderId = parameters.get('folder');

    return folderId
      ? { section: 'sharedWithMe', folderId }
      : { section: 'myFiles' };
  });

  return (
    <div className="app">
      <header className="header">
        <strong>My app</strong>
        <label>
          User{' '}
          <select
            value={userName}
            onChange={({ target }) => {
              setUserName(target.value);
            }}
          >
            {[...new Set([userName, 'mona', 'ali'])].map((name) => (
              <option key={name}>{name}</option>
            ))}
          </select>
        </label>
        <button
          type="button"
          onClick={() => {
            setLocale(locale === 'en' ? 'ar' : 'en');
          }}
        >
          {locale === 'en' ? 'Arabic' : 'English'}
        </button>
      </header>
      <main className="content">
        <Filegrove
          key={userName}
          // Your app has a session of its own, and needs no headers for this.
          headers={() => ({ 'X-Playground-User': userName })}
          locale={locale}
          location={location}
          onLocationChange={setLocation}
          sharePageUrl={`/shared.html?locale=${locale}`}
        />
      </main>
    </div>
  );
}
