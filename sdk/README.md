# Filegrove SDK

Connects your app to [Filegrove](../README.md). It is written in TypeScript, has no dependencies, and runs on Node.js 22 or newer and in browsers.

| Import                  | Runs on          | Gives you                                                                   |
| ----------------------- | ---------------- | --------------------------------------------------------------------------- |
| `@filegrove/sdk/server` | Your backend     | `FilegroveClient`: the route for your frontend, your users, and their files |
| `@filegrove/sdk`        | Browser, backend | `DriveClient`: the files of one user                                        |

If you want a complete files page, you need the first one and [`@filegrove/react`](../ui/README.md). Nothing else.

## Add a files page

This takes four steps. The examples use Express, and React with Vite. **For [Next.js](../docs/other-frameworks.md#nextjs), [NestJS](../docs/other-frameworks.md#nestjs) and others, start on [their own page](../docs/other-frameworks.md).**

**1. Run Filegrove.** You need Docker. In the folder [`core`](../core) of this repository:

```bash
docker compose up --build --wait api
```

It uses the ports 3000, 5432 and 8333. If one is taken, choose another one in the file `core/.env`. You need only the lines for the ports that are taken:

```bash
API_PORT=3010
DATABASE_PORT=5433
STORAGE_PORT=8334
```

It accepts browsers from `http://localhost:5173`, where Vite runs. If your frontend has another address, add that to `core/.env`:

```bash
ALLOWED_ORIGINS=http://localhost:4200
```

Filegrove is ready when the command ends. To check, open http://localhost:3000/v1/health, with your `API_PORT` if you set one.

**2. Tell your backend where it is.** The packages are not published yet, so make them yourself with Node.js 24. Run these in the folder `sdk`, and then again in the folder `ui`:

```bash
npm ci
npm run build
npm pack --silent
```

Then install the SDK in your backend, with the path from there to this repository:

```bash
npm install ../filegrove/sdk/filegrove-sdk-0.0.0.tgz
```

And add these to the environment of your backend, such as its `.env` file. This key is only for your computer. It must never reach a browser.

```bash
# The port is API_PORT, if you set it in step 1.
FILEGROVE_URL=http://localhost:3000
FILEGROVE_API_KEY=local-only-api-key-never-use-in-production
```

Node.js does not read `.env` by itself. If your app does not either, add `--env-file=.env` to your start script, such as `node --watch --env-file=.env server.js`.

**3. Add one route to your backend.** `getUser` tells Filegrove who is signed in to your app. Return your user as it is, with an `id` and a `name`, or nothing when nobody is signed in. `findSignedInUser` and `findColleagues` stand for your own code.

```ts
import { FilegroveClient } from '@filegrove/sdk/server';
import type { Request } from 'express';

const filegrove = new FilegroveClient();

// After the middleware that reads your cookies or tokens.
app.use(
  '/api/filegrove',
  filegrove.nodeHandler({
    // Use your own session here, never the body or the address of the request.
    getUser: (request: Request) => findSignedInUser(request),
    // Lets people find each other by name to share. Leave it out if you like.
    searchUsers: (query, user) => findColleagues(user, query),
  }),
);
```

**4. Add one component to your frontend.**

```bash
npm install ../filegrove/sdk/filegrove-sdk-0.0.0.tgz ../filegrove/ui/filegrove-react-0.0.0.tgz
```

```tsx
import { Filegrove } from '@filegrove/react';
import '@filegrove/react/styles.css';

// Show the page only while someone is signed in, with their id.
export function FilesPage({ userId }: { userId: string | number }) {
  return (
    <div style={{ height: '100vh' }}>
      <Filegrove key={userId} />
    </div>
  );
}
```

The component calls `/api/filegrove` at the address of your page. If your backend has another port, let Vite forward these calls, unless it does already:

```ts
// vite.config.ts, with the port of your backend
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

export default defineConfig({
  plugins: [react()],
  server: { proxy: { '/api': 'http://localhost:4000' } },
});
```

Keep the `key`. When someone else signs in without a reload, it starts a new drive for them. Without it, they could see and change the files of the last person for up to 15 minutes.

**Check it.** Sign in to your app, open the page, upload a file, reload, and download it. Filegrove creates a user when they first open the page, so there is nothing to copy or synchronize. If something fails, see [what to do](../ui/README.md#if-something-does-not-work).

### Who can share with whom

Everyone can share with links. With `searchUsers`, people also find each other by name in the share dialog. `user` is what `getUser` returned. The drive shows what you return, so you decide what matches the text and whether this user is in the list. Return only those whom they may find, up to 100, as `{ id, name, details }`. `details` is optional and tells people with the same name apart, such as an email address:

```ts
searchUsers: async (query, user) => {
  const people = await findColleagues(user, query);

  return people.map(({ id, name, email }) => ({ id, name, details: email }));
},
```

`searchUsers` decides whom people can find. It is not a permission: someone who already knows the id of another user can share with them. Run one Filegrove for each group of people that must stay apart.

## Work with files from your backend

`asUser` gives you the files of one user. Filegrove checks what this user may do, just as in the browser.

```ts
// Your user, with an `id` and a `name`. Filegrove creates them if they are new.
// If you know that they exist, `asUser(user.id)` is enough.
const drive = filegrove.asUser(user);

const folder = await drive.folders.create({ name: 'Website' });

// They must be known to Filegrove. This is needed only if they never opened it.
await filegrove.users.save({ id: member.id, name: member.name });
await drive.nodes.share(folder.id, { userId: member.id, role: 'editor' });
await drive.nodes.unshare(folder.id, { userId: member.id });

// `pdf` is a Buffer. For a file on the disk, use `await openAsBlob(path)` of
// `node:fs`, which does not load it into memory.
const file = await drive.files.upload(pdf, {
  name: 'invoice.pdf',
  // Without it, browsers cannot preview the file.
  mimeType: 'application/pdf',
  parentId: folder.id,
});

// Downloads the file. Works for one hour, for anyone who has it. To show the
// file in the browser instead, add { disposition: 'inline' }.
const { url } = await drive.files.getUrl(file.id);
```

Call `asUser` as often as you like. It keeps the token, and there is nothing to close.

Bytes go straight to your storage, so your backend must reach the address of storage that browsers use. Inside Docker, `localhost` is the container itself, so run your backend outside Docker while you develop.

If a name is taken, the new item gets another one, such as `Website (1)`. So create a folder once, and keep its id.

A **node** is a file or a folder. Keep `node.id` in your database. It never changes, also when the node is renamed, moved or gets new content.

A file id that comes from a browser can be any file. Check it before you keep it:

```ts
// Null when the user may not see it, when it is not a file, or when it is not
// inside this folder or a deeper one.
const file = await drive.files.find(fileId, { inside: project.folderId });
```

To show many of them, ask once. The answer leaves out what the user may not see:

```ts
const files = await drive.nodes.getMany(fileIds);
```

## Manage your users

`id` is always the id that the user has in **your** app. It must never change, and never go to someone else later, because the files belong to it. Pass a number or a string. A missing or empty id fails with a clear error.

What comes back from Filegrove is always a string, such as `'42'` for `42`. Remember this when you compare the two.

```ts
await filegrove.users.save({ id, name }); // Creates or renames. Also takes a list
// of any length, and `storageLimitBytes`.
await filegrove.users.update(id, { storageLimitBytes: 5_000_000_000 });

const { storage } = await filegrove.users.get(id);
const people = await filegrove.users.getMany(ids); // Leaves out unknown ids.

await filegrove.users.suspend(id); // Works at once. The files stay.
await filegrove.users.activate(id);

// Someone leaves: blocks them, then gives their files to someone else.
await filegrove.users.offboard(id, { giveFilesTo: managerId });
```

If `offboard` fails halfway, such as when the manager has no space left, the user stays blocked. Call it again after you solved it.

`filegrove.iterateAuditEvents()` tells who did what, the newest first.

## Upload and download in your own screens

In React, put `<FilegroveProvider key={user.id}>` around the part of your app for signed-in users, and call `useDrive()` anywhere inside. See [`@filegrove/react`](../ui/README.md#use-the-files-in-your-own-components). Without React, create the client yourself. It uses the same route as the component.

```ts
import { DriveClient } from '@filegrove/sdk';

const drive = new DriveClient(); // Or { endpoint: '/other/route' }

const file = await drive.files.upload(input.files[0], {
  parentId: folder.id,
  onProgress: ({ sentBytes, totalBytes }) => {},
  signal,
});

drive.close();
```

Always call `close()` when the user signs out. It stops what still runs and forgets the token, which works for up to 15 minutes.

Bytes go straight from the browser to your storage, never through your backend.

If someone else can sign in without a reload, call `drive.close()` and create a new one for them. A client never changes its user.

## Links

People make links in the drive, and visitors open them without an account, on a page that Filegrove has at `/shared`. From your code:

```ts
const { token } = await drive.links.create(folder.id, { allowDownload: true });
const address = `https://files.example.com/shared#share=${token}`;
```

The address starts with that of Filegrove for browsers. On your computer, that is `http://localhost:3000`.

To show links on a page of your own, use `VisitorClient` from `@filegrove/sdk`, or [the component](../ui/README.md#show-links-on-your-own-page).

## Lists

`list` returns one page. `iterate` goes through all of them.

```ts
const { items, nextCursor } = await drive.nodes.list({ parentId: folder.id });

for await (const node of drive.nodes.iterate({ section: 'sharedWithMe' })) {
}
```

## Errors

Every failure is a `FilegroveError`. Act on its `code`, which your editor completes. Its `message`, such as `QUOTA_EXCEEDED: …`, is for your logs. Never show it to people: write a text of your own for each `code` that they can meet.

```ts
import { FilegroveError } from '@filegrove/sdk';

try {
  await drive.files.upload(file);
} catch (error) {
  if (error instanceof FilegroveError && error.code === 'QUOTA_EXCEEDED') {
    showMessage('You have no space left.');
  } else {
    throw error;
  }
}
```

In your backend, turn it into an answer of your own. `code` and `status` come from Filegrove, and `status` is `null` when it did not answer:

```ts
import { FilegroveError } from '@filegrove/sdk/server';
import type { ErrorRequestHandler } from 'express';

const answerFilegroveError: ErrorRequestHandler = (
  error,
  request,
  response,
  next,
) => {
  if (error instanceof FilegroveError) {
    const status =
      error.status === null || error.status === 401 ? 502 : error.status;
    response.status(status).json({ code: error.code });
  } else {
    next(error);
  }
};

// After your routes.
app.use(answerFilegroveError);
```

`find` returns `null` where `get` throws. Requests that are safe to repeat are tried up to three times.

## In production

| Setting                | What it is                                                                                            |
| ---------------------- | ----------------------------------------------------------------------------------------------------- |
| `FILEGROVE_URL`        | The address that your backend uses, such as `http://filegrove:3000` inside Docker                     |
| `FILEGROVE_PUBLIC_URL` | The address that browsers use, such as `https://files.example.com`. Without it, it is `FILEGROVE_URL` |
| `FILEGROVE_API_KEY`    | The `API_KEY` of Filegrove                                                                            |

Filegrove needs the address of your frontend in `ALLOWED_ORIGINS`, and so does your storage in its CORS rules. The [guide to deploy core](../core/README.md) shows both.
