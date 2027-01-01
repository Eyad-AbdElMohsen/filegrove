import { renderToString } from 'react-dom/server';
import { expect, it } from 'vitest';
import { Filegrove } from './filegrove.js';

// @vitest-environment node

it('renders on a server, for apps that do', () => {
  const html = renderToString(<Filegrove />);

  expect(html).toContain('Loading…');
});
