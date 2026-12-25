# Filegrove

A self-hosted file drive for your app: folders, uploads, sharing, links, search and trash.

> Not released yet. The API can still change.

| Part                   | What it is                                                        |
| ---------------------- | ----------------------------------------------------------------- |
| [core](core/README.md) | The backend: a REST API with PostgreSQL and S3-compatible storage |
| [sdk](sdk/README.md)   | The client for your backend and for browsers, in TypeScript       |
| [ui](ui/README.md)     | The drive as a component, in English and Arabic                   |

Your app keeps its own accounts, and tells Filegrove who is signed in. Files go straight from the browser to your storage.

## Add it to your app

One route in your backend:

```ts
import { FilegroveClient } from '@filegrove/sdk/server';
import type { Request } from 'express';

const filegrove = new FilegroveClient();

app.use(
  '/api/filegrove',
  filegrove.nodeHandler({
    // Who is signed in, from your own session: { id, name }, or nothing.
    getUser: (request: Request) => findSignedInUser(request),
    // Whom they can find by name to share with. Optional.
    searchUsers: (query, user) => findColleagues(user, query),
  }),
);
```

One component in your frontend:

```tsx
import { Filegrove } from '@filegrove/react';
import '@filegrove/react/styles.css';

<Filegrove key={user.id} />;
```

**[Start here](sdk/README.md#add-a-files-page).** It takes four steps. See also [other frameworks and languages](docs/other-frameworks.md). To let an AI assistant do it, give it [docs/filegrove-for-ai.md](docs/filegrove-for-ai.md).

## Try it

You need Docker and Node.js 24.

```bash
cd core
docker compose up -d --build --wait api
cd ../sdk
npm ci
npm run build
cd ../ui
npm ci
npm run dev
```

Open http://localhost:5173. Add `?user=sara&locale=ar` to start as someone else or in Arabic.

Read [AGENTS.md](AGENTS.md) before changing code.

## License

[MIT](LICENSE)
