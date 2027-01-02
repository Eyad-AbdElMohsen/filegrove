# Filegrove

**A TypeScript SDK and a React component that add a file manager, like Google Drive, to your app.**

```bash
npm install @filegrove/sdk @filegrove/react
```

They work with a server that you run yourself, from a Docker image. All of it is open source.

![The drive inside an app: folders and files with their owner, date and size](docs/images/drive.png)

Your users get folders, uploads, sharing and links inside your app. You add one route to your backend and one component to your frontend. The component [takes your colours, words and language](docs/customize-the-drive.md), or you [build your own screens](docs/your-own-screens.md) with the SDK alone.

- **Folders and uploads**: drag files in, also very large ones
- **Sharing**: with other users, as viewers or editors
- **Links**: for people without an account, with a password and an end date if you like
- **Finding things**: previews, search, stars and recent files
- **Trash**: deleted files can come back

Use it when people in your app need a place for their files: documents in a client portal, invoices in a business app, course material in a school app, or shared folders for a team.

> The version is below 1.0, so the API can still change.

## Is it for you?

**Yes**, if your app needs what people know from Google Drive or Dropbox, with your own users and on your own servers. You would otherwise build permissions, large uploads, sharing, links, search and trash yourself.

**No**, if one of these is enough:

- **Only an upload button:** use an upload library and a bucket.
- **The files that people already have in Google Drive:** use the API of Google. Filegrove is a drive of its own, and does not sync with others.
- **A finished product with its own sign-in**, such as Nextcloud. Filegrove is a part for an app that you build.
- **No server to run:** Filegrove needs Docker, PostgreSQL and S3 storage.

## What you write

**One route in your backend.** It tells Filegrove who is signed in:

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

**One component in your frontend.** It shows the drive:

```tsx
import { Filegrove } from '@filegrove/react';
import '@filegrove/react/styles.css';

<Filegrove key={user.id} />;
```

**[Get started](docs/get-started.md)** takes you to a working files page in four steps. To let an AI assistant do it, give it [this one file](docs/filegrove-for-ai.md).

## How it works

```mermaid
flowchart LR
  browser["Browser"] -- "1. Who am I?" --> backend["Your backend"]
  backend -- "2. A token for Eyad, please" --> filegrove["Filegrove"]
  browser -- "3. Show my folders" --> filegrove
  browser -- "4. File contents" --> storage[("Your storage")]
```

1. The browser asks your backend who is signed in.
2. Your backend tells Filegrove, and gets a token for this user, which goes back to the browser.
3. With the token, the browser asks Filegrove for folders, sharing and search.
4. The contents of files go straight between the browser and your storage, never through your backend.

The SDK and the component do all of this for you.

**Do I need another users table?** No. Your app keeps its users as they are. Filegrove has a database of its own, and knows each user by the `id` and the name that you give it.

**Why a second token?** The sign-in of your app stays between the browser and your backend. Filegrove gets its own token, which works only for files and lasts 15 minutes. The component gets it and renews it, so you never handle it.

[How it works](docs/how-it-works.md) says more.

## Try it

This runs the drive from the code of this repository. You need Docker and Node.js 24.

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

Open http://localhost:5173. You are Eyad. Upload a file, share it with Ali, and then press Ctrl and the period key and choose Ali to see what was shared.

![Sharing the folder Invoices: Ali can edit, and Sara can view](docs/images/share.png)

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
