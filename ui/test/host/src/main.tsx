import { Filegrove } from '@filegrove/react';
import '@filegrove/react/styles.css';
import {
  QueryClient,
  QueryClientProvider,
  useQuery,
} from '@tanstack/react-query';
import { useState } from 'react';
import type { CSSProperties, ReactElement } from 'react';
import { createRoot } from 'react-dom/client';
import './host.css';

const API_URL = 'https://files.test';

const DARK_BACKGROUND = {
  '--fg-background': 'rgb(1, 2, 3)',
} as CSSProperties;

/** An app with its own query client, wild styles, and two drives. */
function Host(): ReactElement {
  const [isOpen, setIsOpen] = useState(true);
  const { data } = useQuery({
    queryKey: ['current-user'],
    queryFn: () => 'data of the host',
  });

  return (
    <main>
      <p id="host-text">{data}</p>
      <button
        id="host-button"
        onClick={() => {
          setIsOpen(!isOpen);
        }}
        type="button"
      >
        Toggle
      </button>
      {isOpen && (
        <>
          <div id="english">
            <Filegrove
              apiUrl={API_URL}
              getToken={() => Promise.resolve('token-mona')}
              theme="light"
            />
          </div>
          <div id="arabic" style={DARK_BACKGROUND}>
            <Filegrove
              apiUrl={API_URL}
              getToken={() => Promise.resolve('token-ali')}
              locale="ar"
              theme="dark"
            />
          </div>
        </>
      )}
    </main>
  );
}

const root = document.querySelector('#root');

if (!root) {
  throw new Error('The page has no root element');
}

createRoot(root).render(
  <QueryClientProvider client={new QueryClient()}>
    <Host />
  </QueryClientProvider>,
);
