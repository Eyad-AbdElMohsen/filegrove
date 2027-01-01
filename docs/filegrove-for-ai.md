# Filegrove for AI assistants

Give this file to an AI assistant, together with a request such as "add a files page to my app". It is enough alone: it has the steps, the rules and the reference of the REST API. [The documentation](https://github.com/Eyad-AbdElMohsen/filegrove/blob/main/docs/README.md) for people says more.

Filegrove is a self-hosted file drive: folders, uploads, sharing, links, search and trash.

| Part                    | What it is                                                                   | Read more                                                                                      |
| ----------------------- | ---------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------- |
| core                    | A service with a REST API. Runs in Docker, with PostgreSQL 16 and S3 storage | [core](https://github.com/Eyad-AbdElMohsen/filegrove/blob/main/core/README.md)                 |
| `@filegrove/sdk/server` | For the backend: the route for the frontend, users, and files                | [sdk](https://github.com/Eyad-AbdElMohsen/filegrove/blob/main/sdk/README.md)                   |
| `@filegrove/sdk`        | For the browser: files of the signed-in user, uploads, links                 | [sdk](https://github.com/Eyad-AbdElMohsen/filegrove/blob/main/sdk/README.md)                   |
| `@filegrove/react`      | The whole drive as a component, also for pages without React                 | [ui](https://github.com/Eyad-AbdElMohsen/filegrove/blob/main/ui/README.md)                     |
| The connect route       | What a backend in another language answers to the browser                    | [connect-route](https://github.com/Eyad-AbdElMohsen/filegrove/blob/main/docs/connect-route.md) |

The server is the Docker image `ghcr.io/eyad-abdelmohsen/filegrove:0.1.0`. The two packages are on npm.

## Instructions for the assistant

1. Look at the app first: its backend framework, how it finds the signed-in user, its frontend framework and its ports. Ask only for what the code does not tell.
2. Follow [the four steps](#add-a-files-page) in order. Do the check at the end before you add more.
3. Do not guess names. The types of the SDK have every method and error code, and this file has every route. If you cannot read the types, ask for the page of [the documentation](https://github.com/Eyad-AbdElMohsen/filegrove/blob/main/docs/README.md) about it.
4. Keep these rules. Breaking one is a security hole:
   - The API key stays on the backend. It never reaches a browser, a mobile app, a public environment variable (`NEXT_PUBLIC_*`, `VITE_*`) or a log.
   - `getUser` reads your session, never the body, query or path that the browser sends. A user whom the app has blocked counts as not signed in.
   - Tokens and signed URLs stay in memory. Do not store or log them.
   - Nobody may act with the token of the last user, which works for up to 15 minutes. Show `<Filegrove />` and `<FilegroveProvider>` only while someone is signed in, with `key={user.id}`. On sign-out, call `unmount()` after `mountFilegrove`, and `close()` on a `DriveClient` that you made in the browser.
   - Check a file id that comes from a browser with `files.find(id, { inside })` before you keep it.
5. Do not build again what Filegrove already does: permissions, quotas, name conflicts, trash and links.
6. Do not send file bytes through the backend of the app. Browsers send them straight to storage.

| The app                                       | Needs                                                          |
| --------------------------------------------- | -------------------------------------------------------------- |
| React 19, wants a complete files page         | The four steps                                                 |
| Vue, Angular, older React or no framework     | The four steps, with `mountFilegrove` instead of the component |
| Its own design                                | Steps 1 to 3, then `DriveClient`, or `useDrive` in React       |
| Only a backend that stores files of users     | Steps 1 and 2, then `filegrove.asUser(user)`                   |
| A backend in another language than JavaScript | The four steps, with the connect route as step 3               |
| A mobile app, or a client in another language | Steps 1 to 3, then the reference below                         |

A mobile app gets its token from the same route as the browser: `POST /api/filegrove` with its own sign-in and the header `X-Filegrove: 1`.

## How it fits together

```text
browser ── own session ──> app backend ── API key ──> core
   │                                                   │
   ├── Authorization: Bearer <user token> ───────────> │
   │                                                   │
   └── signed URLs, file bytes only ──> storage <──────┘
```

- The `id` of a user is their id in the app, everywhere. It is any text up to 255 characters. The SDK also takes numbers, but what comes back is always a string. It must never change, and never go to another person. Files and folders get a UUID from core.
- A user token lasts 15 minutes. The SDK gets a new one through the backend when it ends.
- An item is called a node. Its `type` is `folder` or `file`. Keep its `id` in the database of the app, never its name or address: people rename and move it.
- Core sends no emails, notifications or webhooks, and has no sign-in page. The app does that.

## Add a files page

The examples use Express, and React with Vite. Do the same in the frameworks of the app.

**1. Run Filegrove.** It needs Docker. In a folder of its own, outside the app:

```bash
curl -o compose.yaml https://raw.githubusercontent.com/Eyad-AbdElMohsen/filegrove/main/docs/compose.yaml
docker compose up --wait
```

In Windows PowerShell, write `curl.exe` instead of `curl`. It uses the ports 3000 and 8333. If one is taken, set only that one in the file `.env` beside `compose.yaml`: `API_PORT=3010` or `STORAGE_PORT=8334`. It accepts browsers from `http://localhost:5173` only. If the frontend has another address, set `ALLOWED_ORIGINS=http://localhost:4200` there too. Filegrove is ready when the command ends, and `/v1/health` answers, such as `http://localhost:3000/v1/health` without another `API_PORT`.

To use a PostgreSQL 16 server that the developer already has, create a database there whose owner is its user. Set `DATABASE_URL=postgresql://user:password@host.docker.internal:5432/filegrove` in the same `.env`. In the container, `localhost` is not this computer. On Linux, the server must also accept connections from the network of Docker. Then run `docker compose up --wait --scale database=0`.

**2. Install the packages:**

```bash
# In the backend:
npm install @filegrove/sdk
# In the frontend, or in an app that is both:
npm install @filegrove/sdk @filegrove/react
```

Add this to the environment of the backend:

```bash
# The port is API_PORT, if you set it.
FILEGROVE_URL=http://localhost:3000
FILEGROVE_API_KEY=local-only-api-key-never-use-in-production
```

Node.js does not read `.env` by itself. If the app does not either, start it with `node --env-file=.env`.

**3. Add one route to the backend,** after the middleware that reads the session:

```ts
import { FilegroveClient } from '@filegrove/sdk/server';
import type { Request } from 'express';

const filegrove = new FilegroveClient();

app.use(
  '/api/filegrove',
  filegrove.nodeHandler({
    // From the app's own session: the user with `id` and `name`, or nothing.
    getUser: (request: Request) => findSignedInUser(request),
    // Optional: lets people find each other by name. Return only those whom
    // this user may find, as { id, name, details? }.
    searchUsers: (query, user) => findColleagues(user, query),
  }),
);
```

- **NestJS with Express:** call the handler with `(request, response, next)` in a controller with `@All(['', 'users'])`. Use `@Controller('api/filegrove')`, or `@Controller('filegrove')` if the app has the global prefix `api`. A guard that refuses must throw `UnauthorizedException`. With `ConfigModule`, create the client in a provider, with `new FilegroveClient({ url, apiKey })`.
- **Next.js, Hono and others with a web `Request`:** use `filegrove.handler({ getUser })` for `GET` and `POST`. In Next.js, the file is `app/api/filegrove/[[...path]]/route.ts`. It also uses port 3000, so set `API_PORT=3010` and `ALLOWED_ORIGINS=http://localhost:3000` in the `.env` of step 1, and `FILEGROVE_URL=http://localhost:3010` in `.env.local` of the app. The file with `<Filegrove />` starts with `'use client'`.
- **Another language:** write [the connect route](#the-connect-route) yourself.

**4. Add one component to the frontend,** on a page for signed-in users:

```tsx
import { Filegrove } from '@filegrove/react';
import '@filegrove/react/styles.css';

export function FilesPage({ userId }: { userId: string | number }) {
  return (
    <div style={{ height: '100vh' }}>
      <Filegrove key={userId} />
    </div>
  );
}
```

It calls `/api/filegrove` at the address of the page. If the backend has another port, forward `/api` to it, in Vite with `server: { proxy: { '/api': 'http://localhost:4000' } }`.

Without React 19, import `mountFilegrove` from `@filegrove/react/mount`, and the same styles. `const drive = mountFilegrove(element)` shows the drive, and `drive.unmount()` takes it away. Call that when the user signs out. In an app with React 18 or older, npm refuses the package because it asks for React 19. The script has its own React inside, so install it with `npm install --legacy-peer-deps @filegrove/sdk @filegrove/react`.

**Check:** sign in, open the page, upload a file, reload, and download it. Then sign in as someone else without a reload, and see that the files of the first user are gone.

### Work with files in code

```ts
// Backend, with the rights of this user:
const drive = filegrove.asUser(user); // With `id` and `name`.
const folder = await drive.folders.create({ name: 'Invoices' });
const file = await drive.files.upload(buffer, {
  name: 'invoice.pdf',
  mimeType: 'application/pdf', // Without it, browsers cannot preview the file.
  parentId: folder.id,
});
const { url } = await drive.files.getUrl(file.id); // Works for one hour.

// The other person must be known to Filegrove.
await filegrove.users.save({ id: member.id, name: member.name });
await drive.nodes.share(folder.id, { userId: member.id, role: 'editor' });

// Someone leaves: blocks them, then gives their files to someone else.
await filegrove.users.offboard(leaver.id, { giveFilesTo: managerId });

// How long the history stays. What is left out stays as it is, null is forever.
await filegrove.auditRetention.update({ contentDays: 90, accessDays: 1095 });
```

In the browser, `new DriveClient()` from `@filegrove/sdk` has the same methods, and `useDrive()` returns one inside `<FilegroveProvider key={user.id}>`. Every failure is a `FilegroveError` with a `code`, from [Errors](#errors) or from the SDK itself. Its `message` is for logs: show people a text of the app for each `code`.

Bytes go straight to storage, also from a backend. So a backend that uploads must reach the address of storage that browsers use. Inside Docker, `localhost` is the container itself, so run the backend outside Docker while you develop.

### The connect route

For a backend without the SDK. Both parts take the user from the session of the app, refuse a request without the header `X-Filegrove` with 403 and `HEADER_MISSING`, and answer 401 with `NOT_SIGNED_IN` when nobody is signed in. Errors are `{ "error": { "code": "..." } }`, and every answer has `Cache-Control: no-store`.

- `POST /api/filegrove`: ask core for a token with `POST /v1/users/:userId/tokens` and the `name` of the user. Answer `{ apiUrl, userId, token, canSearchUsers }`, where `apiUrl` is the address of core for browsers, without `/v1`. `userId` is a string. A user without an id must fail, never become a text such as `None`. If core refuses with `USER_SUSPENDED`, answer 403 with that code. For any other failure, answer 502 with `TOKEN_FAILED`.
- `GET /api/filegrove/users?query=`: only if `canSearchUsers` is true. Find up to 100 people whom this user may share with, save them with `PUT /v1/users`, and answer `{ userId, users: [{ id, name, details? }] }`. `userId` is the signed-in user, so the browser notices when someone else has signed in.

## API reference

### With the API key

Header `X-API-Key`. Backend only.

| Route                             | Body                                                     | Answer                                                                                             |
| --------------------------------- | -------------------------------------------------------- | -------------------------------------------------------------------------------------------------- |
| `PUT /v1/users/:userId`           | `name`, `storageLimitBytes?`                             | 200 `User`                                                                                         |
| `GET /v1/users/:userId`           |                                                          | 200 `User` with `storage`, the answer of `GET /v1/storage/usage`                                   |
| `PUT /v1/users`                   | `users`: up to 100 of `{ id, name, storageLimitBytes? }` | 200 `{ items: User[] }` in the same order                                                          |
| `PATCH /v1/users/:userId`         | `name?`, `storageLimitBytes?`                            | 200 `User`. Changes only what you send                                                             |
| `POST /v1/users/lookup`           | `userIds`, up to 100                                     | 200 `{ items }`, each like `GET`. Unknown ids are left out                                         |
| `POST /v1/users/:userId/tokens`   | `name?`                                                  | 201 `{ token, expiresInSeconds }`. With a name, it creates or renames the user first               |
| `POST /v1/users/:userId/suspend`  |                                                          | 200 `User`                                                                                         |
| `POST /v1/users/:userId/activate` |                                                          | 200 `User`                                                                                         |
| `POST /v1/users/:userId/transfer` | `toUserId`                                               | 204. Gives everything the user owns to the other user. Can take a while                            |
| `GET /v1/audit-events?nodeId=`    |                                                          | 200 page of `AuditEvent`, newest first                                                             |
| `GET /v1/audit-retention`         |                                                          | 200 `AuditRetention`                                                                               |
| `PATCH /v1/audit-retention`       | `contentDays?`, `accessDays?`, `deletionDays?`           | 200 `AuditRetention`. 1 to 36,500 days, or `null` for forever. Older events are deleted once a day |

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

// Days that audit events stay, for the whole install. Null, the default, means forever.
interface AuditRetention {
  contentDays: number | null; // Created, uploaded, replaced, renamed, moved.
  accessDays: number | null; // Roles, links and owners.
  deletionDays: number | null; // Trashed, restored, removed, returned, deleted.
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

1. Use the image `ghcr.io/eyad-abdelmohsen/filegrove:0.1.0`. Do not deploy `compose.yaml`: its secrets are public.
2. Prepare a PostgreSQL 16 database and a private bucket, and set the settings above. Make each secret with `openssl rand -hex 32`.
3. Before each new version, run the image once with `npm run migration:deploy`, then start it. `/v1/health` tells if it is ready.
4. Put HTTPS in front of core and set `TRUSTED_PROXY_COUNT`.
5. In the backend, set `FILEGROVE_URL` to the address that it uses for core, `FILEGROVE_PUBLIC_URL` to the one that browsers use, and `FILEGROVE_API_KEY` to the `API_KEY` of core.
6. Set `ALLOWED_ORIGINS` to the address of the app, and allow `PUT` from it in the CORS rules of the bucket.
7. Delete incomplete multipart uploads after 8 days, and everything under `zips/` after 2 days, with lifecycle rules of the bucket.
8. If the app has a Content Security Policy, add the address of core to `connect-src`, and the address of storage to `connect-src`, `frame-src`, `img-src` and `media-src`. The drive also needs `style-src-attr 'unsafe-inline'`. With a nonce for styles, repeat it in `<meta property="csp-nonce" nonce="...">`.
9. Back up both the database and the bucket. Neither is enough alone.

On Amazon S3, core needs `s3:PutObject`, `s3:GetObject`, `s3:DeleteObject`, `s3:ListBucket`, `s3:AbortMultipartUpload` and `s3:ListMultipartUploadParts`.

## When something fails

| What happens                                                | Cause                                                                  |
| ----------------------------------------------------------- | ---------------------------------------------------------------------- |
| CORS error on a call to core                                | The origin of the app is not in `ALLOWED_ORIGINS`. The port counts too |
| CORS error on a `PUT` to storage                            | The bucket does not allow the origin of the app                        |
| Storage answers 403 to a part                               | The URL expired, the size differs, or the host in the URL was changed  |
| `USER_NOT_FOUND` when creating a token                      | The user was never saved. Send their `name` with the request           |
| `USER_NOT_FOUND` when sharing                               | The other person was never saved in core                               |
| `401` on every call                                         | `Bearer ` is missing, or the API key was sent instead of a user token  |
| Files stay from the last user                               | The drive was not taken off the page at sign-out, or has no `key`      |
| `STORAGE_FAILED` or `NETWORK_FAILED` when a backend uploads | It cannot reach the address of storage that browsers use               |
| The drive is not visible                                    | Its parent has no height, or `styles.css` is not imported              |
| Browser cannot reach a signed URL                           | `STORAGE_PUBLIC_ENDPOINT` is not an address that the browser can open  |
