# Filegrove core

The backend of [Filegrove](../README.md): folders, uploads, sharing and trash, behind a REST API. To show the drive in your app, add the React component in [ui](../ui/README.md).

> Not released yet. The API can still change.

## Run it

You need Docker. To add Filegrove to your app, follow [the four steps](../sdk/README.md#add-a-files-page) instead: they start core without the demo, which uses the port of Vite. To look at core with its demo:

```bash
docker compose up --build
```

- Demo: http://localhost:5173
- Health check: http://localhost:3000/v1/health
- API docs: http://localhost:3000/docs

If a port is taken, or your own frontend has another address than http://localhost:5173, put these into a file `.env` in this folder:

```bash
API_PORT=3010
DEMO_PORT=5174
DATABASE_PORT=5433
STORAGE_PORT=8334
ALLOWED_ORIGINS=http://localhost:4200
```

The demo is a small page where Mona and Ali upload, share and download files. `demo/server.js` plays your backend, and `demo/public/api.js` shows the calls that a frontend makes.

`compose.yaml` is for local use. Its password, API key and secrets are public, so do not deploy it as it is.

The database user must own the database, because the migrations add the PostgreSQL extensions `pg_trgm` and `btree_gin`. Otherwise ask an administrator to add both first.

## Connect your app

**With JavaScript or TypeScript, use [the SDK](../sdk/README.md).** It does all of this for you. For a page in the browser with another backend language, see [the connect route](../docs/connect-route.md). To call the API yourself:

1. Your backend asks for a token with the API key, and gives the `token` in the answer to your frontend. This also creates the user, or changes their name. The token lasts 15 minutes:

   ```bash
   curl -X POST http://localhost:3000/v1/users/42/tokens \
     -H 'X-API-Key: local-only-api-key-never-use-in-production' \
     -H 'Content-Type: application/json' \
     -d '{"name": "Mona"}'
   ```

2. Your frontend calls Filegrove with `Authorization: Bearer <token>`. Add its origin to `ALLOWED_ORIGINS` first.

`42` is the user's id in your app. It must never change, and never go to another person. Take it from your own session, never from what the browser sends. Never send the API key to a browser.

Lists return `items` and a `nextCursor`. Send it back as `cursor`, with the same filters, to get the next page. `limit` is 50 by default and 100 at most.

## Settings

Filegrove reads its settings from environment variables. `.env.example` lists all of them. These are the ones that change what your users can do:

| Setting                       | Default    | What it does                                                        |
| ----------------------------- | ---------- | ------------------------------------------------------------------- |
| `DEFAULT_STORAGE_LIMIT_BYTES` | 1 GiB      | Space for a new user. Your backend can send another limit per user. |
| `UPLOAD_MAX_FILE_SIZE_BYTES`  | about 5 TB | The largest file.                                                   |
| `UPLOAD_ALLOWED_MIME_TYPES`   | all types  | A list such as `image/*,application/pdf`.                           |
| `TRASH_RETENTION_DAYS`        | 30         | Days in trash before an item is deleted for good.                   |
| `ALLOWED_ORIGINS`             | none       | Web addresses that may call the API from a browser.                 |

The type is what the client says about the file. Filegrove does not look inside, so do not use the list as protection against harmful files. New limits apply to new uploads only.

## Upload a file

1. Start with `POST /v1/uploads`. Leave out `parentId` for the top of the drive:

   ```json
   {
     "fileName": "photo.jpg",
     "sizeBytes": 20971520,
     "mimeType": "image/jpeg",
     "parentId": "the id of a folder",
     "requestId": "a new UUID for each upload"
   }
   ```

   `requestId` is optional. With it, you can send the same request again when no answer arrives: you get the same upload, and it takes no space twice.

2. The answer has the `id` of the upload, `partSizeBytes`, `partCount`, and signed URLs for the first 100 `parts`. Cut the file into parts of that size and send each one with `PUT` to its `url`. The bytes go straight to storage.
3. For the other parts, or when a URL has expired after an hour, call `POST /v1/uploads/:id/parts` with `{ "partNumbers": [101, 102] }`, up to 100 at a time.
4. Call `POST /v1/uploads/:id/complete`. The file appears in its folder. You can repeat the call safely.

If the user gives up, call `DELETE /v1/uploads/:id`. Otherwise the upload holds its space for 7 days. `GET /v1/uploads` lists the uploads a user has not finished. `demo/public/api.js` has all of this in code.

To replace the content of a file, call `POST /v1/nodes/:id/content` with the new size and the `contentId` you last saw, then send the parts and complete it in the same way. The item keeps its name, owner and sharing. The owner of the file pays for the space, and needs room for the new content until the old one is gone.

## Download files

- **One file:** `GET /v1/nodes/:id/download` returns a URL that works for one hour without a token. Add `?disposition=inline` to show the file in the browser, with text read as UTF-8. That works for PDF, plain text, audio, video and the common image types. The others answer 400, because types such as HTML and SVG can hold scripts. The browser is told not to keep a copy.
- **Folders, or several items:** `POST /v1/downloads` with `{ "nodeIds": [...] }` starts a zip in the background. Call `GET /v1/downloads/:id` until the status is `ready` or `failed`. When it is ready, open its `url`. A zip holds up to 5,000 items and is deleted after 24 hours.

The zip is a copy, so its URL is refused when the user may no longer have what is inside: 404 when a chosen item is gone, and 409 when a file in it was changed or taken out. Start a new one then.

## Share with a link

There are two kinds. Filegrove has the page for both at `/shared`: `/shared#node=<id>` and `/shared#share=<token>`. Your app can also have its own.

- **Link access** opens an item to anyone who has its id. `PUT /v1/nodes/:id/link-access` with `{ "role": "viewer" }`, `"editor"` or `null`. People without an account read it at `/v1/public/nodes/:id`. Editing needs a user token.
- **Share links** are view only and can have a password, an expiry date and downloads turned off. With downloads off, visitors only get files that a browser can show. They can still save what they see.

To use a share link:

1. Create it with `POST /v1/nodes/:id/share-links` and `{ "allowDownload": true }`.
2. Give people the address `https://files.example.com/shared#share=<token>`. Browsers do not send the part after `#`, so it stays out of server logs.
3. A page of your own sends `{ "token": "..." }` to `POST /v1/public/share-links/open`, with the `password` if there is one, and gets a `visitorToken` for one hour.
4. It reads `/v1/public/share-links/nodes/:id`, and `/children` or `/download` under it, with `Authorization: Bearer <visitorToken>`.

Both kinds work only while the person who made them is active and still an editor of the item. If the API runs behind a proxy, set `TRUSTED_PROXY_COUNT`, so that password attempts are counted for each visitor and not for the proxy. Each API container counts on its own.

## Find files

- `GET /v1/search?name=report` finds any part of a name in the user's files and in everything shared with them. Items they can open only by link are left out.
- `GET /v1/nodes?section=recent` lists the files a user uploaded, changed or opened. `section=starred` lists what they marked with `PUT /v1/nodes/:id/star`.

Every item in a list also says what the user may do with it: their `role`, their `ownRole` without link access, `canMove`, `isStarred`, `isInOwnDrive` and `isInTrash`. `GET /v1/nodes/:id` adds the `ancestors` for breadcrumbs. Use them to decide which actions to show. The API checks every action again.

## Change the owner

- A user offers an item with `POST /v1/ownership-invitations`, and the other user accepts, declines or lets it wait. The offer makes the other user an editor at once, and they stay one if they decline. After they accept, the old owner stays an editor. The new owner needs enough space. A folder takes everything inside it along, but the items inside keep their owners.
- When a user leaves your app, suspend them and call `POST /v1/users/:id/transfer` from your backend with the `toUserId` of the new owner. It moves everything the user owns at once, without an invitation. They keep only what other people share with them. A very large drive can take a while: about 30 seconds for 100,000 items in our test, so give the request a long timeout.

## See who did what

`GET /v1/audit-events` with the header `X-API-Key` lists changes, newest first: uploads, renames, moves, sharing, trash and new owners. Add `?nodeId=` for the events that name one item, also after it is deleted. When a folder is moved or deleted, the event names the folder and not what is inside. Events cannot be changed or deleted. Downloads are not recorded.

## What your app does

Filegrove sends no emails or notifications, and has no sign-in page. Your app owns the accounts and tells people about shares and invitations.

## Storage

Filegrove keeps files in Amazon S3, or in a server with the same API. Docker Compose starts [SeaweedFS](https://github.com/seaweedfs/seaweedfs). For your own bucket:

- Set the `STORAGE_*` variables from [.env.example](.env.example).
- Use a private bucket without versioning. Otherwise storage keeps the bytes of deleted files.
- On Amazon S3, allow these actions: `s3:PutObject`, `s3:GetObject`, `s3:DeleteObject`, `s3:ListBucket`, `s3:AbortMultipartUpload` and `s3:ListMultipartUploadParts`.
- Allow `PUT` from your web origins in the CORS rules of the bucket.
- Add a lifecycle rule that deletes incomplete multipart uploads after 8 days. An upload lasts 7 days.
- Add a lifecycle rule that deletes everything under `zips/` after 2 days. Filegrove deletes zips itself, and this catches one that a crash left behind.

Files are at `files/<fileId>`, without folders or names. The tree is only in the database, so a rename or a move is instant and never copies bytes. This also means that you need a backup of both the database and the bucket.

## Deploy

1. Build the image in the root of the repository with `docker build -f core/Dockerfile -t filegrove .`, and have a PostgreSQL 16 database and a bucket ready.
2. Set the variables from [.env.example](.env.example), with new random values for `API_KEY`, `USER_TOKEN_SECRET` and `SHARE_LINK_SECRET`. Browsers must reach `STORAGE_PUBLIC_ENDPOINT`, or `STORAGE_ENDPOINT` without it.
3. Before each new version, run the image once with the command `npm run migration:deploy`.
4. Start the image. It listens on port 3000, and `/v1/health` tells if it is ready. Put HTTPS in front of it, and set `TRUSTED_PROXY_COUNT`.
5. Set `ALLOWED_ORIGINS` to the address of your frontend. In your backend, set `FILEGROVE_API_KEY` to the `API_KEY`, `FILEGROVE_URL` to the address that the backend uses, and `FILEGROVE_PUBLIC_URL` to the one that browsers use.

## Develop

You need Node.js 24 and Docker.

```bash
npm ci
cp .env.example .env
docker compose up -d database storage
npm run migration:run
npm run start:dev
```

| Command                    | What it does                                                        |
| -------------------------- | ------------------------------------------------------------------- |
| `npm run migration:run`    | Build, then update the tables of Filegrove and of its job queue     |
| `npm run migration:deploy` | The same without the build, for a server                            |
| `npm run check`            | Format check, lint, type check and build                            |
| `npm test`                 | Unit and integration tests. Starts its own PostgreSQL and SeaweedFS |
| `npm run test:unit`        | Unit tests only, without Docker                                     |
| `npm run api:describe`     | Writes the API description that the SDK builds its types from       |

Read [AGENTS.md](AGENTS.md) and [../AGENTS.md](../AGENTS.md) before changing code.

## License

[MIT](LICENSE)
