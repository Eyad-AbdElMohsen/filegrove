# Filegrove

**A file drive for your app, on your own servers.**

![The drive inside an app: folders and files with their owner, date and size](docs/images/drive.png)

It always starts with one upload button. Then people ask for folders. Then they want to share one with a colleague, send a link to a client, and get back the file they deleted by mistake. One day you notice that you are building a second product.

Filegrove is that second product, already built. You add it to your app, and your users get:

- **Folders and uploads**, by dragging files in, also very large ones
- **Sharing** with other people, as viewers or editors
- **Links** for people without an account, with a password and an end date if you like
- **Previews, search and stars**, to find things again
- **A trash**, to get back what was deleted
- **English and Arabic**, from left to right and from right to left

> Not released yet. The API can still change.

## What you write

One route in your backend, to say who is signed in:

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

And one component in your frontend, to show the drive:

```tsx
import { Filegrove } from '@filegrove/react';
import '@filegrove/react/styles.css';

<Filegrove key={user.id} />;
```

**[Get started](docs/get-started.md)** takes you from here to a working files page in four steps. Would you rather let an AI assistant do it? Give it [this one file](docs/filegrove-for-ai.md).

## How it works

```mermaid
flowchart LR
  browser["Browser"] -- "1. Who am I?" --> backend["Your backend"]
  backend -- "2. A token for Mona, please" --> filegrove["Filegrove"]
  browser -- "3. Show my folders" --> filegrove
  browser -- "4. File contents" --> storage[("Your storage")]
```

1. The browser asks your backend who is signed in.
2. Your backend tells Filegrove, and gets a token for this user. The token works for 15 minutes, and goes back to the browser.
3. With the token, the browser asks Filegrove for folders, sharing and search.
4. The contents of files go straight between the browser and your storage. A large video never passes through your backend.

The SDK and the component do all of this for you.

Your users keep the accounts they have. Filegrove has no sign-in page, and never asks for their passwords. [Read more about how it works](docs/how-it-works.md).

## Is it for you?

**Yes, if** people in your app need a place for their files, and you want that place inside your app, with the files in storage that you control.

**Probably not, if** you need:

- only a profile picture or one attachment. An upload to a bucket is simpler
- a separate product with accounts of its own, and not a part of your app
- folders that sync with a computer, or documents that people write together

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

Open http://localhost:5173. You are Mona. Upload something, share it with Ali, and then choose Ali at the top of the page to see it from the other side. The button beside the names turns everything into Arabic:

![The same drive in Arabic, from right to left](docs/images/drive-arabic.png)

## Find your way

| You want to                     | Go to                                                     |
| ------------------------------- | --------------------------------------------------------- |
| Add Filegrove to your app       | [Get started](docs/get-started.md)                        |
| Read everything                 | [The documentation](docs/README.md)                       |
| Look at the backend             | [core](core/README.md): a REST API with PostgreSQL and S3 |
| Look at the TypeScript client   | [sdk](sdk/README.md): for your backend and for browsers   |
| Look at the drive on the screen | [ui](ui/README.md): the React component                   |
| Change the code of this project | [AGENTS.md](AGENTS.md), for people and AI agents alike    |

## License

[MIT](LICENSE)
