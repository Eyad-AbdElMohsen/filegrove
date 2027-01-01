import { useState } from 'react';
import type { ReactElement } from 'react';
import { Filegrove } from '../../src/public.js';
import type { FilegroveLocation, Locale } from '../../src/public.js';
import { DevTools } from './dev-tools.component.js';

const parameters = new URLSearchParams(window.location.search);

/** The drive on the whole screen, with floating tools to try things out. */
export function Playground(): ReactElement {
  const [userName, setUserName] = useState(parameters.get('user') ?? 'eyad');
  const [locale, setLocale] = useState<Locale>(
    parameters.get('locale') === 'ar' ? 'ar' : 'en',
  );

  const [location, setLocation] = useState<FilegroveLocation>(() => {
    const folderId = parameters.get('folder');

    return folderId
      ? { section: 'sharedWithMe', folderId }
      : { section: 'myFiles' };
  });

  const [theme, setTheme] = useState<'light' | 'dark' | 'system'>(() => {
    const kept = localStorage.getItem('theme');

    return kept === 'light' || kept === 'dark' ? kept : 'system';
  });

  return (
    <div className="app">
      <main className="content">
        <Filegrove
          key={userName}
          // Your app has a session of its own, and needs no headers for this.
          headers={() => ({ 'X-Playground-User': userName })}
          locale={locale}
          theme={theme}
          onThemeChange={(next) => {
            localStorage.setItem('theme', next);
            setTheme(next);
          }}
          location={location}
          onLocationChange={setLocation}
          sharePageUrl={`/shared.html?locale=${locale}`}
        />
      </main>
      <DevTools
        locale={locale}
        onLocaleChange={setLocale}
        onUserChange={setUserName}
        userName={userName}
        userNames={[...new Set([userName, 'eyad', 'ali'])]}
      />
    </div>
  );
}
