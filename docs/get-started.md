# Get started

Four steps, and your app has a files page. The examples use Express, and React with Vite.

**Do you use something else?** For [Next.js](other-frameworks.md#nextjs), [NestJS](other-frameworks.md#nestjs), [Python](connect-route.md), older React, Vue and others, see [other frameworks](other-frameworks.md) first.

You need Docker, Node.js 22 or newer, and React 19 in your frontend.

## 1. Run Filegrove

Make a folder for it, such as `filegrove`, and run this there. It downloads [one file](compose.yaml) and starts Filegrove with a database and storage:

```bash
curl -o compose.yaml https://raw.githubusercontent.com/Eyad-AbdElMohsen/filegrove/main/docs/compose.yaml
docker compose up --wait
```

In Windows PowerShell, write `curl.exe` instead of `curl`.

When the command ends, Filegrove is running. To see for yourself, open http://localhost:3000/v1/health, or the port that you chose.

If it stops with `ports are not available` or `port is already allocated`, open this:

<details>
<summary>A port is taken, or your frontend is not at http://localhost:5173</summary>

Filegrove uses the ports 3000 and 8333. If one is taken, create the file `.env` beside `compose.yaml` and choose another one there. You need only the line for the port that is taken:

```bash
API_PORT=3010
STORAGE_PORT=8334
```

It accepts browsers from `http://localhost:5173`, where Vite runs. If your frontend has another address, add that to the same file:

```bash
ALLOWED_ORIGINS=http://localhost:4200
```

Then run `docker compose up --wait` again.

</details>

<details>
<summary>You already have a PostgreSQL server</summary>

Filegrove can use it, with a database of its own. It is tested with PostgreSQL 16:

```sql
CREATE ROLE filegrove LOGIN PASSWORD 'choose-a-password';
CREATE DATABASE filegrove OWNER filegrove;
```

Add its address to the file `.env` beside `compose.yaml`. Filegrove runs in a container, where `localhost` is the container itself. Write `host.docker.internal` for your computer:

```bash
DATABASE_URL=postgresql://filegrove:choose-a-password@host.docker.internal:5432/filegrove
```

Then start Filegrove without the database that comes with it:

```bash
docker compose up --wait --scale database=0
```

On Linux, your PostgreSQL server must also accept connections from the network of Docker.

</details>

## 2. Tell your backend where it is

In the folder of **your backend**:

```bash
npm install @filegrove/sdk
```

And add these to the environment of your backend, such as its `.env` file:

```bash
# The port is API_PORT, if you set it in step 1.
FILEGROVE_URL=http://localhost:3000
FILEGROVE_API_KEY=local-only-api-key-never-use-in-production
```

The API key is the master key: it can act as any of your users. Keep it in your backend, and never let it reach a browser.

> Node.js does not read `.env` by itself. If your app does not either, add `--env-file=.env` to your start script, such as `node --watch --env-file=.env server.js`.

## 3. Add one route to your backend

The drive in the browser calls this route to ask who is signed in. `nodeHandler` makes the whole route, so you write it once, and only answer the question in `getUser`. Return your user as it is, with an `id` and a `name`, or nothing when nobody is signed in.

You do not need a new table or a copy of your users. Filegrove keeps the `id` and the name in its own database.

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

`findSignedInUser` and `findColleagues` stand for your own code. In JavaScript, leave out the types.

To check the route, start your backend and call it without signing in, with the port of your backend:

```bash
curl -X POST -H 'X-Filegrove: 1' http://localhost:4000/api/filegrove
```

In Windows PowerShell, write `curl.exe` instead of `curl`. The answer `{"error":{"code":"NOT_SIGNED_IN"}}` is right: the route is there, and nobody is signed in.

## 4. Add one component to your frontend

In the folder of **your frontend**:

```bash
npm install @filegrove/sdk @filegrove/react
```

```tsx
import { Filegrove } from '@filegrove/react';
import '@filegrove/react/styles.css';

// Show the page only while someone is signed in, with their id.
export function FilesPage({ userId }: { userId: string | number }) {
  return (
    // The drive fills this height. Choose one that fits your page.
    <div style={{ height: '100vh' }}>
      <Filegrove key={userId} />
    </div>
  );
}
```

Then show it where your app knows the user, such as `{user && <FilesPage userId={user.id} />}`.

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

> **Keep the `key`.** When someone else signs in without a reload, it starts a new drive for them. Without it, they could see and change the files of the last person for up to 15 minutes.

## See it work

Sign in to your app and open the page. Upload a file, reload, and download it. Then sign in as someone else: they must not see your files. If all of this works, you are done.

You do not have to register anyone. Filegrove creates each user when they first open the page.

Something is not right? [Find what you see in this table](when-something-goes-wrong.md#while-you-set-it-up).

---

Next: [How it works](how-it-works.md), or go straight to [working with files from your backend](backend-files.md).
