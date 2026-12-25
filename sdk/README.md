# Filegrove SDK

Connects your app to [Filegrove](../README.md). It is written in TypeScript, has no dependencies, and runs on Node.js 22 or newer and in browsers.

| Import                  | Runs on          | Gives you                                                                   |
| ----------------------- | ---------------- | --------------------------------------------------------------------------- |
| `@filegrove/sdk/server` | Your backend     | `FilegroveClient`: the route for your frontend, your users, and their files |
| `@filegrove/sdk`        | Browser, backend | `DriveClient`: the files of one user                                        |

If you want a complete files page, you need the first one and [`@filegrove/react`](../ui/README.md). Nothing else.

## Add a files page

This takes four steps. The examples use Express and React 19. For others, see [Other frameworks](#other-frameworks).

**1. Run Filegrove.** In the folder `core`, with the address of your frontend:

```bash
ALLOWED_ORIGINS=http://localhost:5173 docker compose up --build --wait api
```

**2. Tell your backend where it is.** The key never leaves your backend. This one is only for your computer.

```bash
npm install @filegrove/sdk
```

```bash
FILEGROVE_URL=http://localhost:3000
FILEGROVE_API_KEY=local-only-api-key-never-use-in-production
```

**3. Add one route to your backend.** `getUser` tells Filegrove who is signed in to your app. Return `null` when nobody is.

```ts
import { FilegroveClient } from '@filegrove/sdk/server';

const filegrove = new FilegroveClient();

app.use(
  '/api/filegrove',
  filegrove.nodeHandler({
    // Use your own session here, never the body or the address of the request.
    getUser: async (request) => {
      const user = await findSignedInUser(request);

      return user && { id: user.id, name: user.name };
    },
  }),
);
```

**4. Add one component to your frontend.**

```bash
npm install @filegrove/react
```

```tsx
import { Filegrove } from '@filegrove/react';
import '@filegrove/react/styles.css';

export function FilesPage() {
  return <Filegrove />;
}
```

**Check it.** Sign in to your app, open the page, upload a file, reload, and download it. Filegrove creates a user when they first open the page, so there is nothing to copy or synchronize.

### Let people share with each other

Add `searchUsers`, and the share dialog can find people by name. Return only those whom this user may find.

```ts
filegrove.nodeHandler({
  getUser,
  searchUsers: async (query, user) => {
    const people = await findColleagues(user.id, query);

    return people.map(({ id, name, email }) => ({ id, name, details: email }));
  },
});
```

`searchUsers` decides whom people can find. It is not a permission: someone who already knows the id of another user can share with them. Run one Filegrove for each group of people that must stay apart.

### Other frameworks

`nodeHandler` fits everything that is built on the Node.js request, such as Express and NestJS. `handler` takes a web `Request` and returns a `Response`, for Next.js, Hono, SvelteKit, Remix and Bun:

```ts
// Next.js: app/api/filegrove/[[...path]]/route.ts
const handler = filegrove.handler({ getUser });

export { handler as GET, handler as POST };
```

## Work with files from your backend

`asUser` gives you the files of one user. Filegrove checks what this user may do, just as in the browser.

```ts
const drive = filegrove.asUser({ id: user.id, name: user.name });

const folder = await drive.folders.create({ name: 'Website' });

// They must be known to Filegrove. This is needed only if they never opened it.
await filegrove.users.save({ id: member.id, name: member.name });
await drive.nodes.share(folder.id, { userId: member.id, role: 'editor' });
await drive.nodes.unshare(folder.id, { userId: member.id });

const file = await drive.files.upload(blob, {
  name: 'invoice.pdf',
  parentId: folder.id,
});
const { url } = await drive.files.getUrl(file.id);
```

A **node** is a file or a folder. Keep `node.id` in your database. It never changes, also when the node is renamed, moved or gets new content.

A file id that comes from a browser can be any file. Check it before you keep it:

```ts
// Null when the user may not see it, or when it is not inside this folder.
const file = await drive.nodes.find(nodeId, { inside: project.folderId });
```

## Manage your users

`id` is always the id that the user has in **your** app, as a string. Filegrove shows no other one. It must never change, and never go to someone else later, because the files belong to it.

```ts
await filegrove.users.save({ id, name }); // Creates or renames. Also takes a list.
await filegrove.users.update(id, { storageLimitBytes: 5_000_000_000 });

const { storage } = await filegrove.users.get(id);
const people = await filegrove.users.getMany(ids); // Leaves out ids it does not know.

await filegrove.users.suspend(id); // Works at once. The files stay.
await filegrove.users.activate(id);

// Someone leaves: blocks them, then gives their files to someone else.
await filegrove.users.offboard(id, { giveFilesTo: managerId });
```

## Upload and download in your own screens

In React, put `FilegroveProvider` around your app and call `useDrive()` anywhere inside. See [`@filegrove/react`](../ui/README.md). Without React, create the client yourself. It uses the same route as the component.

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

Always call `close()` when the user signs out. It stops what still runs and forgets the token.

Bytes go straight from the browser to your storage, never through your backend.

## Lists

`list` returns one page. `iterate` goes through all of them.

```ts
const { items, nextCursor } = await drive.nodes.list({ parentId: folder.id });

for await (const node of drive.nodes.iterate({ section: 'sharedWithMe' })) {
}
```

## Errors

Every failure is a `FilegroveError`. Act on its `code`, which your editor completes.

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

`find` returns `null` where `get` throws. Requests that are safe to repeat are tried up to three times.

## In production

| Setting                | What it is                                                                                            |
| ---------------------- | ----------------------------------------------------------------------------------------------------- |
| `FILEGROVE_URL`        | The address that your backend uses, such as `http://filegrove:3000` inside Docker                     |
| `FILEGROVE_PUBLIC_URL` | The address that browsers use, such as `https://files.example.com`. Without it, it is `FILEGROVE_URL` |
| `FILEGROVE_API_KEY`    | The `API_KEY` of Filegrove                                                                            |

Filegrove needs the address of your frontend in `ALLOWED_ORIGINS`, and so does your storage in its CORS rules. The [guide to deploy core](../core/README.md) shows both.
