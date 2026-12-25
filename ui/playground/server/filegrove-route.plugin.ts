import { FilegroveClient } from '@filegrove/sdk/server';
import type { Plugin } from 'vite';
import { FILEGROVE_URL } from './filegrove-url.constant.js';

const PEOPLE = ['mona', 'ali', 'aliaa'].map((name) => ({
  id: name,
  name,
  details: `${name}@example.com`,
}));

/**
 * Stands in for the backend of your app. The playground has no sign-in, so
 * anyone can be anyone. A real app reads the user from its own session.
 */
export function filegroveRoute(): Plugin {
  return {
    name: 'filegrove-route',
    configureServer({ middlewares }) {
      const filegrove = new FilegroveClient({
        url: FILEGROVE_URL,
        apiKey:
          process.env.FILEGROVE_API_KEY ??
          'local-only-api-key-never-use-in-production',
      });

      const answer = filegrove.nodeHandler({
        getUser: ({ headers }) => {
          const name = String(headers['x-playground-user']);

          return { id: name, name };
        },
        searchUsers: (query) =>
          PEOPLE.filter(({ name }) => name.includes(query.toLowerCase())),
      });

      middlewares.use('/api/filegrove', (request, response, next) => {
        void answer(request, response, next);
      });
    },
  };
}
