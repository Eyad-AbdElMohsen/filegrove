# Filegrove: integration guide for AI assistants

This file has everything needed to add Filegrove to an existing app. A developer pastes it into an AI assistant, together with a request such as "add a files page to my app".

Filegrove is a self-hosted file drive: folders, uploads, sharing, links, search and trash. It has two parts:

- **Core** is a separate service with a REST API. It runs in Docker, next to the app, with PostgreSQL 16 and S3 storage.
- **`@filegrove/react`** shows the whole drive and calls core. It is a React 19 component, and also a script for pages without React. It is optional: any client can use the REST API.

## Instructions for the assistant

Follow these when you write code from this guide.

1. Look at the app first: its backend framework, how it finds the signed-in user, its frontend framework and its port. Ask the developer only for what the code does not tell.
2. Work in the order of the steps below, and run the check at the end of each step before the next one.
3. Use only the routes, fields, props and settings in this file. If something is missing here, read `/docs-json` of the running core. Do not guess names.
4. Keep these rules. Breaking one is a security hole:
   - The API key stays on the backend. It never reaches a browser, a mobile app, a public environment variable (`NEXT_PUBLIC_*`, `VITE_*`) or a log.
   - The backend takes the user's id from its own session, never from the body, query or path that the browser sends.
   - The token route requires a signed-in user.
   - Tokens and signed URLs stay in memory. Do not store or log them.
   - A token never outlives its user. On sign-out, take the drive off the page, or close the client of step 5.
5. Do not build again what core already does: permissions, quotas, name conflicts, trash and links.
6. Do not send file bytes through the app's backend. Browsers send them straight to storage.

**Which way to take**

| The app                                                                | Do                                                     |
| ---------------------------------------------------------------------- | ------------------------------------------------------ |
| React 19, wants a complete files page                                  | Steps 1, 2, 3, and 4 for links                         |
| Vue, Angular, older React or no framework, wants a complete files page | Steps 1, 2, "Without React" in step 3, and 4 for links |
| Its own design                                                         | Steps 1, 2 and 5                                       |
| Only a backend that stores users' files                                | Steps 1, 2 and 5, with calls from the backend          |

## How it fits together

```text
browser ── own session ──> app backend ── X-API-Key ──> core
   │                                                     │
   ├── Authorization: Bearer <user token> ─────────────> │
   │                                                     │
   └── signed URLs, file bytes only ──> S3 storage <─────┘
```

- A user's `id` is their id in the app, everywhere in the API. It is any text up to 255 characters. It must never change, and never go to another person. Files and folders get a UUID from core.
- A user token lasts 15 minutes. The frontend asks the app's backend for a new one when core answers `401 INVALID_USER_TOKEN`.
- An item is called a node. Its `type` is `folder` or `file`.
- Core sends no emails, notifications or webhooks, and has no sign-in page. The app does that.

## Step 1: Run core

Filegrove is not published yet. There is no public Docker image and no npm package, so `docker pull` and `npm install @filegrove/react` do not work. The developer needs the repository `filegrove` on their computer. Core is in its folder `core` and needs Docker. The drive for browsers is in `ui`, and building it needs Node.js 24.

In the folder `core`, with the port of the app's **frontend** as `DEMO_PORT`:

```bash
DEMO_PORT=3001 docker compose up --build --wait api
```

In PowerShell:

```powershell
$env:DEMO_PORT = '3001'; docker compose up --build --wait api
```

This starts core, PostgreSQL and storage, without the demo. `compose.yaml` allows browsers from `http://localhost:<DEMO_PORT>` only, which is why the port matters. Change `API_PORT` (3000), `DATABASE_PORT` (5432) or `STORAGE_PORT` (8333) in the same way when a port is taken.

Add these to the environment of the app's backend:

```bash
FILEGROVE_URL=http://localhost:3000
FILEGROVE_API_KEY=local-only-api-key-never-use-in-production
```

The key is a public value for local use. Never deploy it.

**Check:** `curl http://localhost:3000/v1/health` answers with `"status":"ok"`. The API docs are at `http://localhost:3000/docs`, and the OpenAPI description at `/docs-json`.

## Step 2: Connect the backend

The backend makes two calls with the API key. Any language works. In TypeScript:

```ts
// filegrove.ts, on the server only
const { FILEGROVE_URL, FILEGROVE_API_KEY = '' } = process.env;

export interface FilegroveUser {
  id: string;
  name: string;
}

/** Core refused a request. Act on `code`, such as `USER_SUSPENDED`. */
export class FilegroveError extends Error {
  readonly status: number;
  readonly code: string;

  constructor(status: number, code: string, message: string) {
    super(`${code}: ${message}`);
    this.name = 'FilegroveError';
    this.status = status;
    this.code = code;
  }
}

/** Creates the user in Filegrove, or updates their name. Safe to repeat. */
export async function saveFilegroveUser(user: FilegroveUser): Promise<void> {
  await callAsApp('PUT', getUserPath(user.id), { name: user.name });
}

/** Returns a token that lasts 15 minutes. The user must be saved first. */
export async function createFilegroveToken(userId: string): Promise<string> {
  const { token } = await callAsApp<{ token: string }>(
    'POST',
    `${getUserPath(userId)}/tokens`,
  );

  return token;
}

/** Calls a route that needs a user token, with the rights of this user. */
export async function callFilegroveAsUser<Answer>(
  userId: string,
  method: string,
  path: string,
  body?: object,
): Promise<Answer> {
  const token = await createFilegroveToken(userId);

  return send(method, path, { Authorization: `Bearer ${token}` }, body);
}

function callAsApp<Answer>(
  method: string,
  path: string,
  body?: object,
): Promise<Answer> {
  return send(method, path, { 'X-API-Key': FILEGROVE_API_KEY }, body);
}

function getUserPath(userId: string): string {
  return `/v1/users/${encodeURIComponent(userId)}`;
}

async function send<Answer>(
  method: string,
  path: string,
  credentials: Record<string, string>,
  body?: object,
): Promise<Answer> {
  if (!FILEGROVE_URL || !FILEGROVE_API_KEY) {
    throw new Error('Set FILEGROVE_URL and FILEGROVE_API_KEY');
  }

  const response = await fetch(`${FILEGROVE_URL}${path}`, {
    method,
    headers: { ...credentials, 'Content-Type': 'application/json' },
    body: body && JSON.stringify(body),
  });
  const answer: unknown =
    response.status === 204 ? undefined : await response.json();

  if (!response.ok) {
    const { error } = answer as { error: { code: string; message: string } };

    throw new FilegroveError(response.status, error.code, error.message);
  }

  return answer as Answer;
}
```

Then add one route to the app, behind its own sign-in. This is Express; do the same in the app's framework:

```ts
app.post('/api/filegrove-token', requireSignIn, async (request, response) => {
  // From the session. Never from the request body.
  const { id, name } = request.user;

  await saveFilegroveUser({ id, name });

  response.set('Cache-Control', 'no-store');
  response.json({ token: await createFilegroveToken(id) });
});
```

If the app uses cookies, protect this `POST` route from other sites like its other routes.

Handle errors where the app handles its others. Express 4 does not catch the errors of `async` routes, so pass them to `next` there. `FilegroveError` tells what went wrong: for example, answer 403 when its `code` is `USER_SUSPENDED`.

To act for a user from the backend, use `callFilegroveAsUser` with any route of the table "With a user token". This creates a folder at the top of the user's drive:

```ts
const folder = await callFilegroveAsUser<{ id: string; name: string }>(
  user.id,
  'POST',
  '/v1/folders',
  { name: 'Invoices' },
);
```

Keep `folder.id` in the app's database, and send it as `parentId` to put folders and files inside. Do not look for the folder by its name: users can rename it, and creating it again makes `Invoices (1)`.

When these happen in the app:

| Event                      | Call                                                                        |
| -------------------------- | --------------------------------------------------------------------------- |
| A user signs up or renames | `PUT /v1/users/:userId`                                                     |
| Filegrove is added later   | `PUT /v1/users` with up to 100 users at once, so others can share with them |
| A plan changes             | `PATCH /v1/users/:userId` with `storageLimitBytes`                          |
| A user is blocked          | `POST /v1/users/:userId/suspend`. Works at once. `/activate` reverses it    |
| A user leaves              | Suspend, then `POST /v1/users/:userId/transfer` with `toUserId`             |

**Check:** signed in to the app, `POST /api/filegrove-token` answers with a `token`. Signed out, it refuses.

## Step 3: Show the drive

Build the package in the folder `ui`:

```bash
npm ci
npm run build
npm pack
```

### With React 19

The app needs a bundler that imports CSS from packages. Install the file that `npm pack` made, with the right path:

```bash
npm install ../filegrove/ui/filegrove-react-0.0.0.tgz
```

```tsx
import { Filegrove } from '@filegrove/react';
import '@filegrove/react/styles.css';

async function getToken(): Promise<string> {
  const response = await fetch('/api/filegrove-token', { method: 'POST' });

  if (!response.ok) {
    throw new Error('Could not get a Filegrove token');
  }

  const { token } = (await response.json()) as { token: string };

  return token;
}

export function FilesPage({ userId }: { userId: string }) {
  return (
    <div style={{ height: '80vh' }}>
      <Filegrove
        key={userId}
        apiUrl="http://localhost:3000"
        getToken={getToken}
      />
    </div>
  );
}
```

- `apiUrl` is the address of core as the **browser** sees it, without `/v1`. Take it from the app's public configuration.
- The drive fills its parent, so the parent needs a height.
- `key` must change when another user signs in. It removes what the last user has seen.
- In a framework with server components, such as Next.js, put `FilesPage` in a file that starts with `'use client'`, because it passes functions.
- Uploads end when the component leaves the page. Keep it mounted when that matters.

### Without React

`mountFilegrove` shows the same drive in any element. React is inside the script, so the app does not need it. Copy `dist/filegrove-mount.js` and `dist/filegrove.css` from the folder `ui` to the public files of the app:

```html
<link rel="stylesheet" href="/filegrove/filegrove.css" />
<div id="files" style="height: 80vh"></div>

<script type="module">
  import { mountFilegrove } from '/filegrove/filegrove-mount.js';

  const drive = mountFilegrove(document.querySelector('#files'), {
    apiUrl: 'http://localhost:3000',
    getToken: async () => {
      const response = await fetch('/api/filegrove-token', { method: 'POST' });

      if (!response.ok) {
        throw new Error('Could not get a Filegrove token');
      }

      return (await response.json()).token;
    },
  });
</script>
```

An app with a bundler can install the package as above, and import `mountFilegrove` from `@filegrove/react/mount` and the styles from `@filegrove/react/styles.css`.

- The options are the props below.
- `drive.update(options)` replaces **all** options, so pass the complete object again.
- Call `drive.unmount()` when the app takes the element away, such as in `onUnmounted` of Vue or `ngOnDestroy` of Angular.
- For another user, unmount and mount again. There is no `key`.

### Props

These are the same with and without React:

```ts
interface FilegroveProps {
  apiUrl: string;
  getToken: () => Promise<string>;
  /** Without it, users cannot add people or offer an item to a new owner. */
  searchUsers?: (query: string, signal: AbortSignal) => Promise<AppUser[]>;
  /** Address of the page in step 4, without a `#`. Without it, no new links. */
  sharePageUrl?: string;
  locale?: 'en' | 'ar'; // `en` by default. `ar` is right to left.
  messages?: Partial<Messages>; // Own words. The type `Messages` is exported.
  theme?: 'light' | 'dark' | 'system'; // `system` by default.
  /** Pass both of these to keep the open place in the address of the app. */
  location?: FilegroveLocation;
  onLocationChange?: (location: FilegroveLocation) => void;
  /** Called after core saved a change of this user. Not for stars. */
  onChange?: (change: FilegroveChange) => void;
  onError?: (failure: { code: string; status: number | null }) => void;
}

interface FilegroveChange {
  action:
    | 'createFolder'
    | 'delete'
    | 'group'
    | 'leave'
    | 'move'
    | 'offer'
    | 'remove'
    | 'rename'
    | 'replaceContent'
    | 'restore'
    | 'share'
    | 'takeOver'
    | 'trash'
    | 'upload';
  nodeIds: string[];
}

interface AppUser {
  externalId: string;
  name: string;
  details?: string; // Tells equal names apart, such as an email address.
}

interface FilegroveLocation {
  section:
    'myFiles' | 'recent' | 'sharedWithMe' | 'starred' | 'trash' | 'storage';
  folderId?: string;
  search?: string;
}
```

`searchUsers` calls a route of the app that finds people by what the user types. Return only people whom this user may find, and only people already saved in core. Otherwise sharing fails with `USER_NOT_FOUND`.

Use `onChange` to keep the id of a new file in the app, or to load the app's own data again. It comes from the browser and tells only what this user does here, so the backend must not trust it. Changes by others and by the API are only in `GET /v1/audit-events`.

Change the look with CSS variables on any element around the drive: `--fg-background`, `--fg-surface`, `--fg-text`, `--fg-text-muted`, `--fg-border`, `--fg-accent`, `--fg-on-accent`, `--fg-hover`, `--fg-selected`, `--fg-danger`, `--fg-radius`, `--fg-font`. Do not style the class names inside: they change.

The component has browsing, search, uploads, downloads, previews, sharing, links, trash, storage use and offering an item to a new owner. Moving everything of a user to another one is a call of the backend, see step 2.

**Check:** open the page, upload a file, reload, and see the file.

## Step 4: Add the page for links

Links lead to a page of the app that works **without** sign-in. Add a public route, such as `/shared`:

```tsx
import { FilegroveShared } from '@filegrove/react';
import '@filegrove/react/styles.css';

export function SharedPage() {
  return (
    <div style={{ height: '100vh' }}>
      <FilegroveShared apiUrl="http://localhost:3000" />
    </div>
  );
}
```

Without React, use `mountFilegroveShared` in the same way as `mountFilegrove`.

Then pass `sharePageUrl: '/shared'` to the drive, as a prop or an option. The component adds `#node=<id>` or `#share=<token>` to that address, and `FilegroveShared` reads it. Do not remove the part after `#` with a redirect. Keep analytics and other foreign scripts off this page, because they could read the link.

`FilegroveShared` also takes `locale`, `messages`, `theme`, `onError` and `onOpenFolder(folderId)`. Pass `onOpenFolder` only when the visitor is signed in, and show `Filegrove` there with the location `{ section: 'sharedWithMe', folderId }`.

**Check:** share a file by link in the drive, and open the link in a private window.

## Step 5: Use the API without the component

Every path starts with `/v1`, and every body is JSON. This client handles expired tokens, uploads of any size and zips:

```ts
// filegrove-client.ts, in the browser
const API_URL = 'http://localhost:3000/v1';
const MAX_PART_URLS_PER_REQUEST = 100;
const WAIT_MILLISECONDS = 1000;

interface UploadPart {
  partNumber: number;
  url: string;
}

interface Upload {
  id: string;
  partSizeBytes: number;
  partCount: number;
  parts: UploadPart[];
}

interface Download {
  id: string;
  status: 'pending' | 'ready' | 'failed';
  url: string | null;
}

/** Core refused a request. Act on `code`. */
export class FilegroveError extends Error {
  readonly status: number;
  readonly code: string;

  constructor(status: number, code: string, message: string) {
    super(`${code}: ${message}`);
    this.name = 'FilegroveError';
    this.status = status;
    this.code = code;
  }
}

/** Belongs to one signed-in user. Close it when they sign out. */
export class FilegroveClient {
  private readonly closing = new AbortController();

  private token: string | null = null;

  /**
   * Stops everything that still runs. Without it, an old upload could ask for a
   * new token, and go on as the user who signed in next.
   */
  close(): void {
    this.closing.abort();
    this.token = null;
  }

  /** `path` has no `/v1`, such as `/nodes?section=myFiles`. */
  async call<Answer>(
    method: string,
    path: string,
    body?: object,
  ): Promise<Answer> {
    this.token ??= await this.loadToken();
    let response = await this.send(method, path, body);

    if (response.status === 401) {
      this.token = await this.loadToken();
      response = await this.send(method, path, body);
    }

    const answer: unknown =
      response.status === 204 ? undefined : await response.json();

    if (!response.ok) {
      const { error } = answer as { error: { code: string; message: string } };

      throw new FilegroveError(response.status, error.code, error.message);
    }

    return answer as Answer;
  }

  /** Without `parentId`, the file goes to the top of the drive. */
  async uploadFile(
    file: File,
    parentId?: string,
  ): Promise<{ id: string; name: string }> {
    const upload = await this.startUpload(file, parentId);

    try {
      await this.sendParts(upload, file);

      return await this.call('POST', `/uploads/${upload.id}/complete`);
    } catch (error) {
      // Otherwise the upload holds its space for 7 days.
      await this.call('DELETE', `/uploads/${upload.id}`).catch(() => {});

      throw error;
    }
  }

  /** Returns a URL that saves one file. It works for an hour without a token. */
  async getFileUrl(nodeId: string): Promise<string> {
    const { url } = await this.call<{ url: string }>(
      'GET',
      `/nodes/${nodeId}/download`,
    );

    return url;
  }

  /** For folders, or for several items at once. */
  async getZipUrl(nodeIds: string[]): Promise<string> {
    let download = await this.call<Download>('POST', '/downloads', { nodeIds });

    while (download.status === 'pending') {
      await wait();
      download = await this.call('GET', `/downloads/${download.id}`);
    }

    if (!download.url) {
      throw new Error('The zip could not be built');
    }

    return download.url;
  }

  private async loadToken(): Promise<string> {
    const response = await fetch('/api/filegrove-token', {
      method: 'POST',
      signal: this.closing.signal,
    });

    if (!response.ok) {
      throw new Error('Could not get a Filegrove token');
    }

    const { token } = (await response.json()) as { token: string };
    // Closed while it waited, so the token can be for someone else.
    this.closing.signal.throwIfAborted();

    return token;
  }

  private send(method: string, path: string, body?: object): Promise<Response> {
    return fetch(`${API_URL}${path}`, {
      method,
      headers: {
        Authorization: `Bearer ${this.token}`,
        ...(body && { 'Content-Type': 'application/json' }),
      },
      body: body && JSON.stringify(body),
      signal: this.closing.signal,
    });
  }

  private async startUpload(file: File, parentId?: string): Promise<Upload> {
    const body = {
      fileName: file.name,
      sizeBytes: file.size,
      mimeType: file.type || 'application/octet-stream',
      parentId,
      // Browsers have this function on HTTPS and localhost only.
      requestId: crypto.randomUUID(),
    };

    try {
      return await this.call('POST', '/uploads', body);
    } catch (error) {
      if (error instanceof FilegroveError) {
        throw error;
      }

      // The answer got lost. The same `requestId` returns the same upload.
      await wait();

      return this.call('POST', '/uploads', body);
    }
  }

  private async sendParts(upload: Upload, file: File): Promise<void> {
    const urls = new Map(
      upload.parts.map((part) => [part.partNumber, part.url]),
    );

    for (let partNumber = 1; partNumber <= upload.partCount; partNumber += 1) {
      const start = (partNumber - 1) * upload.partSizeBytes;
      const part = file.slice(start, start + upload.partSizeBytes);
      const url = urls.get(partNumber);

      if (url && (await this.sendPart(url, part))) {
        continue;
      }

      // The first answer has 100 URLs, and a URL expires after an hour.
      for (const next of await this.signParts(upload, partNumber)) {
        urls.set(next.partNumber, next.url);
      }

      if (!(await this.sendPart(urls.get(partNumber) ?? '', part))) {
        throw new Error(`Storage refused part ${partNumber} of ${file.name}`);
      }
    }
  }

  /** No token and no other headers: the URL is signed. */
  private async sendPart(url: string, part: Blob): Promise<boolean> {
    const response = await fetch(url, {
      method: 'PUT',
      body: part,
      signal: this.closing.signal,
    });

    return response.ok;
  }

  private async signParts(
    upload: Upload,
    firstPartNumber: number,
  ): Promise<UploadPart[]> {
    const count = Math.min(
      MAX_PART_URLS_PER_REQUEST,
      upload.partCount - firstPartNumber + 1,
    );
    const partNumbers = Array.from(
      { length: count },
      (_, index) => firstPartNumber + index,
    );
    const { parts } = await this.call<{ parts: UploadPart[] }>(
      'POST',
      `/uploads/${upload.id}/parts`,
      { partNumbers },
    );

    return parts;
  }
}

function wait(): Promise<void> {
  return new Promise((resolve) => {
    setTimeout(resolve, WAIT_MILLISECONDS);
  });
}
```

Make one client for each signed-in user:

```ts
// When a user signs in
const filegrove = new FilegroveClient();

// When they sign out, before anyone else can sign in
filegrove.close();
```

- Always call `close()` on sign-out. An app that signs out without loading the page again would otherwise go on with the token of the last user.
- Never keep a client in a variable that several users share, such as at the top of a module that also runs on a server.
- A closed client cannot be used again. An upload that it stopped holds its space for 7 days, or until the user cancels it: `GET /v1/uploads` lists it.

In React, an effect has to create the client that it closes. Strict mode runs each effect twice, so a client from `useState` or `useMemo` would be closed from the start:

```tsx
// filegrove-client-provider.tsx
import { createContext, useContext, useEffect, useState } from 'react';
import type { ReactNode } from 'react';
import { FilegroveClient } from './filegrove-client';

const FilegroveClientContext = createContext<FilegroveClient | null>(null);

/** Give it the user's id as `key`, so the next user gets a new client. */
export function FilegroveClientProvider({ children }: { children: ReactNode }) {
  const [client, setClient] = useState<FilegroveClient | null>(null);

  useEffect(() => {
    const newClient = new FilegroveClient();
    setClient(newClient);

    return () => {
      newClient.close();
    };
  }, []);

  return (
    client && (
      <FilegroveClientContext.Provider value={client}>
        {children}
      </FilegroveClientContext.Provider>
    )
  );
}

export function useFilegroveClient(): FilegroveClient {
  const client = useContext(FilegroveClientContext);

  if (!client) {
    throw new Error('Use it inside FilegroveClientProvider');
  }

  return client;
}
```

Put `<FilegroveClientProvider key={user.id}>` around the signed-in part of the app, and render it only while a user is signed in.

To list a folder, call `GET /nodes?section=myFiles` for the top of the drive and `GET /nodes/:id/children` below it. Send `nextCursor` back as `cursor` until it is `null`.

A backend uses the same routes through `callFilegroveAsUser` from step 2. The signed URLs lead to the public address of storage, so the backend must reach that address too.

For complete types, run `npx openapi-typescript http://localhost:3000/docs-json -o filegrove-api.ts`.

**Check:** upload a file, list `myFiles`, and open the URL of the file.

## API reference

### With the API key

Header `X-API-Key`. Backend only.

| Route                             | Body                                                     | Answer                                                                               |
| --------------------------------- | -------------------------------------------------------- | ------------------------------------------------------------------------------------ |
| `PUT /v1/users/:userId`           | `name`, `storageLimitBytes?`                             | 200 `User`                                                                           |
| `GET /v1/users/:userId`           |                                                          | 200 `User` with `storage`, the answer of `GET /v1/storage/usage`                     |
| `PUT /v1/users`                   | `users`: up to 100 of `{ id, name, storageLimitBytes? }` | 200 `{ items: User[] }` in the same order                                            |
| `PATCH /v1/users/:userId`         | `name?`, `storageLimitBytes?`                            | 200 `User`. Changes only what you send                                               |
| `POST /v1/users/lookup`           | `userIds`, up to 100                                     | 200 `{ items }`, each like `GET`. Unknown ids are left out                           |
| `POST /v1/users/:userId/tokens`   | `name?`                                                  | 201 `{ token, expiresInSeconds }`. With a name, it creates or renames the user first |
| `POST /v1/users/:userId/suspend`  |                                                          | 200 `User`                                                                           |
| `POST /v1/users/:userId/activate` |                                                          | 200 `User`                                                                           |
| `POST /v1/users/:userId/transfer` | `toUserId`                                               | 204. Gives everything the user owns to the other user. Can take a while              |
| `GET /v1/audit-events?nodeId=`    |                                                          | 200 page of `AuditEvent`, newest first                                               |

### With a user token

Header `Authorization: Bearer <token>`.

| Route                                                  | Body or query                                                         | Answer                                                                                  |
| ------------------------------------------------------ | --------------------------------------------------------------------- | --------------------------------------------------------------------------------------- |
| `GET /v1/me`                                           |                                                                       | 200 `User`                                                                              |
| `GET /v1/nodes`                                        | `?section=` `myFiles`, `recent`, `sharedWithMe`, `starred` or `trash` | 200 page of `NodeView`                                                                  |
| `GET /v1/nodes/:nodeId`                                |                                                                       | 200 `NodeView` with `ancestors: { id, name }[]`                                         |
| `GET /v1/nodes/:nodeId/children`                       |                                                                       | 200 page of `NodeView`                                                                  |
| `GET /v1/search`                                       | `?name=` any part of a name                                           | 200 page of `NodeView`                                                                  |
| `POST /v1/folders`                                     | `name`, `parentId?`                                                   | 201 `Node`                                                                              |
| `POST /v1/nodes/lookup`                                | `nodeIds`, up to 100                                                  | 200 `{ items: NodeView[] }`. Leaves out what the user may not see                       |
| `PATCH /v1/nodes/:nodeId`                              | `name`                                                                | 200 `Node`                                                                              |
| `POST /v1/nodes/move`                                  | `nodeIds`, `destinationId` (`null` is the top)                        | 200 `{ items: Node[] }`                                                                 |
| `POST /v1/nodes/group`                                 | `name`, `nodeIds` from one folder                                     | 201 `Node`, the new folder                                                              |
| `PUT /v1/nodes/:nodeId/star`                           |                                                                       | 204                                                                                     |
| `DELETE /v1/nodes/:nodeId/star`                        |                                                                       | 204                                                                                     |
| `POST /v1/nodes/trash`                                 | `nodeIds`                                                             | 200 `{ items: Node[] }`                                                                 |
| `POST /v1/nodes/restore`                               | `nodeIds`                                                             | 200 `{ items: Node[] }`                                                                 |
| `POST /v1/nodes/delete`                                | `nodeIds` in trash. Cannot be undone                                  | 204                                                                                     |
| `POST /v1/nodes/remove/preview`                        | `nodeIds`                                                             | 200 `{ itemCount, affectedUserCount }`                                                  |
| `POST /v1/nodes/remove`                                | `nodeIds` that others own in your drive. Sends them back              | 204                                                                                     |
| `POST /v1/uploads`                                     | `fileName`, `sizeBytes`, `mimeType?`, `parentId?`, `requestId?`       | 201 `Upload`                                                                            |
| `GET /v1/uploads`                                      |                                                                       | 200 page of open uploads                                                                |
| `POST /v1/uploads/:uploadId/parts`                     | `partNumbers`, up to 100, counted from 1                              | 200 `{ parts }`                                                                         |
| `POST /v1/uploads/:uploadId/complete`                  |                                                                       | 200 `Node`. Safe to repeat                                                              |
| `DELETE /v1/uploads/:uploadId`                         |                                                                       | 204                                                                                     |
| `POST /v1/nodes/:nodeId/content`                       | `sizeBytes`, `mimeType?`, `contentId` last seen, `requestId?`         | 201 `Upload`. Replaces the content when complete                                        |
| `GET /v1/nodes/:nodeId/download`                       | `?disposition=` `attachment` (default) or `inline`                    | 200 `{ url, expiresAt }`                                                                |
| `POST /v1/downloads`                                   | `nodeIds`                                                             | 202 `Download`                                                                          |
| `GET /v1/downloads/:downloadId`                        |                                                                       | 200 `Download`                                                                          |
| `GET /v1/storage/usage`                                |                                                                       | 200 `{ limitBytes, usedBytes, reservedBytes, remainingBytes }`                          |
| `GET /v1/storage/files`                                | `?order=` `desc` (default) or `asc`                                   | 200 page of `{ file: NodeView, folderName }`                                            |
| `GET /v1/nodes/:nodeId/grants`                         |                                                                       | 200 page of `{ userId, name, role, sourceNodeId }`                                      |
| `PUT /v1/nodes/:nodeId/grants/:userId`                 | `role`: `viewer` or `editor`                                          | 200 `{ role, sourceNodeId }`                                                            |
| `DELETE /v1/nodes/:nodeId/grants/:userId`              |                                                                       | 200 `{ role, sourceNodeId }`, the access that is left. Also succeeds when there is none |
| `GET /v1/nodes/:nodeId/link-access`                    |                                                                       | 200 `LinkAccess`                                                                        |
| `PUT /v1/nodes/:nodeId/link-access`                    | `role`: `viewer`, `editor` or `null` for off                          | 200 `LinkAccess`                                                                        |
| `GET /v1/nodes/:nodeId/share-links`                    |                                                                       | 200 page of `ShareLink`                                                                 |
| `POST /v1/nodes/:nodeId/share-links`                   | `allowDownload`, `password?`, `expiresAt?`                            | 201 `ShareLink`                                                                         |
| `PATCH /v1/share-links/:shareLinkId`                   | The same, all optional. `null` removes one                            | 200 `ShareLink`                                                                         |
| `DELETE /v1/share-links/:shareLinkId`                  |                                                                       | 204                                                                                     |
| `GET /v1/ownership-invitations`                        | `?direction=` `received` (default) or `sent`                          | 200 page of `Invitation`                                                                |
| `POST /v1/ownership-invitations`                       | `nodeId`, `toUserId` of the new owner                                 | 201 `Invitation`                                                                        |
| `POST /v1/ownership-invitations/:invitationId/accept`  |                                                                       | 200 `Node`                                                                              |
| `POST /v1/ownership-invitations/:invitationId/decline` |                                                                       | 204, for the recipient                                                                  |
| `POST /v1/ownership-invitations/:invitationId/cancel`  |                                                                       | 204, for the sender                                                                     |

### Without an account

| Route                                               | Needs                                                          | Answer                                                        |
| --------------------------------------------------- | -------------------------------------------------------------- | ------------------------------------------------------------- |
| `GET /v1/health`                                    |                                                                | 200, or 503 without a database                                |
| `GET /v1/public/nodes/:nodeId`                      | Link access on the item                                        | 200 `PublicNode`                                              |
| `GET /v1/public/nodes/:nodeId/children`             | The same                                                       | 200 page of `PublicNode`                                      |
| `GET /v1/public/nodes/:nodeId/download`             | The same, `?disposition=`                                      | 200 `{ url, expiresAt }`                                      |
| `POST /v1/public/share-links/open`                  | `token`, `password?`. 20 attempts a minute for each IP address | 200 `{ visitorToken, expiresInSeconds, allowDownload, node }` |
| `GET /v1/public/share-links/nodes/:nodeId`          | `Bearer <visitorToken>`, one hour                              | 200 `PublicNode`                                              |
| `GET /v1/public/share-links/nodes/:nodeId/children` | The same                                                       | 200 page of `PublicNode`                                      |
| `GET /v1/public/share-links/nodes/:nodeId/download` | The same, `?disposition=`                                      | 200 `{ url, expiresAt }`                                      |

### Types

Dates are ISO 8601 strings in UTC.

```ts
interface Page<Item> {
  items: Item[];
  nextCursor: string | null;
}

interface User {
  id: string; // The user's id in the app.
  name: string;
  status: 'active' | 'suspended';
  storageLimitBytes: number;
}

interface Node {
  id: string;
  parentId: string | null; // Null at the top, or when the user may not see it.
  type: 'folder' | 'file';
  name: string;
  contentId: string | null; // Changes with the content. Null for folders.
  sizeBytes: number | null;
  mimeType: string | null;
  trashedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

interface NodeView extends Node {
  ownerId: string; // The user's id in the app.
  ownerName: string;
  role: 'owner' | 'editor' | 'viewer'; // Link access included.
  ownRole: 'owner' | 'editor' | 'viewer' | null; // Without link access.
  isStarred: boolean;
  isInOwnDrive: boolean;
  canMove: boolean;
  isInTrash: boolean;
}

interface PublicNode {
  id: string;
  type: 'folder' | 'file';
  name: string;
  sizeBytes: number | null;
  mimeType: string | null;
  updatedAt: string;
}

interface Upload {
  id: string;
  partSizeBytes: number;
  partCount: number;
  expiresAt: string;
  parts: { partNumber: number; sizeBytes: number; url: string }[];
}

interface OpenUpload {
  id: string;
  fileName: string;
  sizeBytes: number;
  createdAt: string;
  expiresAt: string;
}

interface Download {
  id: string;
  status: 'pending' | 'ready' | 'failed';
  url: string | null;
  expiresAt: string;
}

interface LinkAccess {
  role: 'editor' | 'viewer' | null; // Set on the item itself.
  effectiveRole: 'editor' | 'viewer' | null; // Folders above included.
  sourceNodeId: string | null;
}

interface ShareLink {
  id: string;
  nodeId: string;
  token: string;
  hasPassword: boolean;
  expiresAt: string | null;
  allowDownload: boolean;
  isActive: boolean;
  createdAt: string;
}

interface Invitation {
  id: string;
  node: PublicNode;
  from: { id: string; name: string };
  to: { id: string; name: string };
  createdAt: string;
}

interface AuditEvent {
  id: string;
  action: string; // Such as `fileUploaded`, `nodesMoved` or `grantSet`.
  actorId: string | null; // Null for a job or the app's backend.
  nodeIds: string[];
  metadata: Record<string, unknown>;
  createdAt: string;
}
```

### Rules and limits

- Unknown fields in a body or query are refused with `VALIDATION_FAILED`. Send only what the tables show.
- `limit` is 50 by default and 100 at most. Keep the other query values the same while following `cursor`.
- `nodeIds` takes 1 to 1,000 different ids. The action applies to all of them or to none.
- Names have up to 255 characters. A taken name becomes `name (1)`, so use the name in the answer.
- Folders can be 31 levels deep.
- An upload lasts 7 days, and its URLs one hour. Send each part with exactly its `sizeBytes`.
- `requestId` is a UUID of your choice, new for each upload. If starting an upload gets no answer, send the same body again: it returns the same upload with fresh URLs, and takes no space twice. A complete or cancelled upload forgets its `requestId`. A repeat fails when the user has lost their role on the folder or file. `GET /v1/uploads` still lists the upload, so they can cancel it.
- `inline` works for PDF, plain text, audio, video, and AVIF, BMP, GIF, JPEG, PNG and WebP images.
- A zip holds up to 5,000 items and lasts 24 hours. A user can have 3 zips in progress.
- A share link password has 4 to 128 characters.
- `mimeType` is what the client says. Core does not check the content or scan for viruses.

Who may do what. A role on a folder also counts for everything inside it, and the owner of a drive has access to everything in it:

| Action                                        | Needs                                       |
| --------------------------------------------- | ------------------------------------------- |
| See, download                                 | `role` viewer                               |
| Rename, replace content, upload into a folder | `role` editor                               |
| Move, group                                   | `canMove`, and the target in the same drive |
| Star                                          | Any `ownRole`                               |
| Share, links                                  | `ownRole` editor. Link access is not enough |
| Leave a shared item                           | `DELETE` your own grant                     |
| Trash, restore, delete, offer to a new owner  | `role` owner                                |
| Remove what others own from your drive        | `isInOwnDrive`, and not the owner           |

Use these fields to decide which buttons to show. Core checks every action again.

### Errors

Every error looks like this. Act on `code`, which stays the same between releases, and never on `message`:

```json
{ "error": { "code": "NODE_NOT_FOUND", "message": "...", "details": [] } }
```

`details` is optional: names of fields, or ids.

| Status   | Codes                                                                                                                                                                                                                                                                                                                                                                                                                                                                   |
| -------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 400      | `VALIDATION_FAILED`, `BAD_REQUEST`, `INVALID_CURSOR`, `NOT_A_FOLDER`, `NOT_A_FILE`, `PART_NOT_FOUND`, `PREVIEW_NOT_AVAILABLE`                                                                                                                                                                                                                                                                                                                                           |
| 401      | `INVALID_USER_TOKEN` (get a new token, try once more), `INVALID_API_KEY`, `PASSWORD_REQUIRED`, `WRONG_PASSWORD`, `INVALID_VISITOR_TOKEN` (open the link again)                                                                                                                                                                                                                                                                                                          |
| 403      | `INSUFFICIENT_ROLE`, `USER_SUSPENDED`, `DOWNLOAD_NOT_ALLOWED`                                                                                                                                                                                                                                                                                                                                                                                                           |
| 404      | `NODE_NOT_FOUND` (also when the user may not see it), `USER_NOT_FOUND` (save the user first), `UPLOAD_NOT_FOUND`, `DOWNLOAD_NOT_FOUND`, `SHARE_LINK_NOT_FOUND`, `INVITATION_NOT_FOUND`, `NOT_FOUND` (no such route)                                                                                                                                                                                                                                                     |
| 409      | `QUOTA_EXCEEDED`, `CHANGED_MEANWHILE` (load again), `UPLOAD_INCOMPLETE`, `REQUEST_ID_USED` (the upload expired, or this request differs from the first one: use a new id), `IN_TRASH`, `NOT_IN_TRASH`, `PARENT_IN_TRASH`, `TOO_DEEP`, `TOO_MANY_ITEMS`, `TOO_MANY_DOWNLOADS`, `MOVE_INTO_ITSELF`, `DIFFERENT_DRIVES`, `DIFFERENT_FOLDERS`, `INHERITED_ROLE`, `OWNER_ROLE_FIXED`, `OWN_ITEM`, `ALREADY_OWNER`, `INVITATION_PENDING`, `USER_SUSPENDED` (the new owner is) |
| 413      | `FILE_TOO_LARGE`, `PAYLOAD_TOO_LARGE`                                                                                                                                                                                                                                                                                                                                                                                                                                   |
| 415      | `FILE_TYPE_NOT_ALLOWED`                                                                                                                                                                                                                                                                                                                                                                                                                                                 |
| 429      | `TOO_MANY_REQUESTS`                                                                                                                                                                                                                                                                                                                                                                                                                                                     |
| 500, 503 | `INTERNAL_ERROR`, `SERVICE_UNAVAILABLE`                                                                                                                                                                                                                                                                                                                                                                                                                                 |

## Settings of core

Environment variables. Core stops at startup when one is missing or not valid, and names it.

| Setting                                              | Default      | Meaning                                                                                       |
| ---------------------------------------------------- | ------------ | --------------------------------------------------------------------------------------------- |
| `DATABASE_URL`                                       | required     | `postgresql://...`. The user must own the database                                            |
| `API_KEY`                                            | required     | At least 32 visible ASCII characters                                                          |
| `USER_TOKEN_SECRET`                                  | required     | At least 32 characters. A new one ends all sessions                                           |
| `SHARE_LINK_SECRET`                                  | required     | At least 32 characters. A new one breaks all share links                                      |
| `STORAGE_BUCKET`                                     | required     | Private, without versioning                                                                   |
| `STORAGE_REGION`                                     | `us-east-1`  |                                                                                               |
| `STORAGE_ENDPOINT`                                   | Amazon S3    | Address of another S3 server                                                                  |
| `STORAGE_PUBLIC_ENDPOINT`                            | the endpoint | Address of storage for browsers, when it is another one                                       |
| `STORAGE_ACCESS_KEY_ID`, `STORAGE_SECRET_ACCESS_KEY` | IAM role     | Set both or none                                                                              |
| `ALLOWED_ORIGINS`                                    | none         | Such as `https://app.example.com,https://www.example.com`. No path, no `/` at the end, no `*` |
| `TRUSTED_PROXY_COUNT`                                | 0            | Proxies in front of core                                                                      |
| `DEFAULT_STORAGE_LIMIT_BYTES`                        | 1 GiB        | Space for a new user                                                                          |
| `UPLOAD_MAX_FILE_SIZE_BYTES`                         | about 5 TB   | The largest file                                                                              |
| `UPLOAD_ALLOWED_MIME_TYPES`                          | all          | Such as `image/*,application/pdf`                                                             |
| `TRASH_RETENTION_DAYS`                               | 30           | Days until items in trash are deleted                                                         |
| `PORT`                                               | 3000         |                                                                                               |
| `NODE_ENV`                                           | `production` | Also `development` or `test`                                                                  |

## Go to production

1. Build the image from the `Dockerfile` of core. Do not deploy `compose.yaml`: its secrets are public.
2. Prepare a PostgreSQL 16 database and a private bucket, and set the settings above. Make each secret with `openssl rand -hex 32`.
3. Before each new version, run the image once with `npm run migration:deploy`, then start it. `/v1/health` tells if it is ready.
4. Put HTTPS in front of core and set `TRUSTED_PROXY_COUNT`.
5. Set `ALLOWED_ORIGINS` to the address of the app, and allow `PUT` from it in the CORS rules of the bucket.
6. Delete incomplete multipart uploads after 8 days, and everything under `zips/` after 2 days, with lifecycle rules of the bucket.
7. If the app has a Content Security Policy, add the address of core to `connect-src`, and the address of storage to `connect-src`, `frame-src`, `img-src` and `media-src`. The drive also needs `style-src-attr 'unsafe-inline'`. With a nonce for styles, repeat it in `<meta property="csp-nonce" nonce="...">`.
8. Back up both the database and the bucket. Neither is enough alone.

On Amazon S3, core needs `s3:PutObject`, `s3:GetObject`, `s3:DeleteObject`, `s3:ListBucket`, `s3:AbortMultipartUpload` and `s3:ListMultipartUploadParts`.

## When something fails

| What happens                            | Cause                                                                  |
| --------------------------------------- | ---------------------------------------------------------------------- |
| CORS error on a call to core            | The origin of the app is not in `ALLOWED_ORIGINS`. The port counts too |
| CORS error on a `PUT` to storage        | The bucket does not allow the origin of the app                        |
| Storage answers 403 to a part           | The URL expired, the size differs, or the host in the URL was changed  |
| `USER_NOT_FOUND` when creating a token  | The user was not saved with `PUT /v1/users/:userId` first              |
| `USER_NOT_FOUND` when sharing           | The other person was never saved in core                               |
| `401` on every call                     | `Bearer ` is missing, or the API key was sent instead of a user token  |
| The drive is not visible                | Its parent has no height, or `styles.css` is not imported              |
| Browser cannot reach a signed URL       | `STORAGE_PUBLIC_ENDPOINT` is not an address that the browser can open  |
| `npm install @filegrove/react` says 404 | The package is not published. Build it as in step 3                    |
