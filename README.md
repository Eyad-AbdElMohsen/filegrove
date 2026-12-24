# Filegrove

A self-hosted file drive for your app: folders, uploads, sharing and trash, behind a REST API.

> Early development. The API is not usable yet.

## Run it

You need Docker.

```bash
docker compose up --build
```

- Health check: http://localhost:3000/v1/health
- API docs: http://localhost:3000/docs

If a port is taken, set `API_PORT`, `DATABASE_PORT` or `STORAGE_PORT`.

`compose.yaml` is for local use. Its password, API key and secrets are public, so do not deploy it as it is.

The database user must own the database, because the migrations add the PostgreSQL extensions `pg_trgm` and `btree_gin`. Otherwise ask an administrator to add both first.

## Connect your app

1. Your backend creates or updates the user with the API key:

   ```bash
   curl -X PUT http://localhost:3000/v1/users/42 \
     -H 'X-API-Key: local-only-api-key-never-use-in-production' \
     -H 'Content-Type: application/json' \
     -d '{"name": "Mona"}'
   ```

2. It asks for a token that lasts 15 minutes, with `POST /v1/users/42/tokens`, and gives it to your frontend.
3. Your frontend calls Filegrove with `Authorization: Bearer <token>`. Add its origin to `ALLOWED_ORIGINS` first.

`42` is the user's id in your app. Never send the API key to a browser.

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

1. `POST /v1/uploads` with the name and the exact size. The answer has a part size and a signed URL for each part.
2. Cut the file into parts and send each one with `PUT` to its URL. The bytes go straight to storage.
3. For more than 100 parts, or when a URL has expired, call `POST /v1/uploads/:id/parts`.
4. Call `POST /v1/uploads/:id/complete`. The file appears in its folder. You can repeat the call safely.

To replace the content of a file, call `POST /v1/nodes/:id/content` with the new size and the `fileId` you last saw, then send the parts and complete it in the same way. The item keeps its name, owner and sharing. The owner of the file pays for the space, and needs room for the new content until the old one is gone.

## Download files

- **One file:** `GET /v1/nodes/:id/download` returns a URL that works for one hour without a token. Add `?disposition=inline` to show an image, PDF, text, audio or video in the browser. Other types, such as HTML and SVG, can hold scripts and are only saved.
- **Folders, or several items:** `POST /v1/downloads` with the `nodeIds` starts a zip in the background. Call `GET /v1/downloads/:id` until the status is `ready`, then open its `url`. If a file in it was moved, changed or deleted meanwhile, the answer is 409 and you start again. A zip holds up to 5,000 items and is deleted after 24 hours.

If the service stops while it writes a zip, storage can keep parts of it. Add a rule to your bucket that aborts incomplete multipart uploads after 8 days. Uploads need 7.

## Share with a link

There are two kinds. Your app builds the address of the page in both.

- **Link access** opens an item to anyone who has its id. `PUT /v1/nodes/:id/link-access` with the role `viewer`, `editor` or `null`. People without an account read it at `/v1/public/nodes/:id`. Editing needs a user token.
- **Share links** are view only and can have a password, an expiry date and downloads turned off. With downloads off, visitors only get files that a browser can show. They can still save what they see. Create one with `POST /v1/nodes/:id/share-links` and put its token in your address. Your page sends the token to `POST /v1/public/share-links/open`, gets a visitor token for one hour, and reads `/v1/public/share-links/nodes/:id` with it.

Both work only while the person who turned them on may still edit the item. If the API runs behind a proxy, set `TRUSTED_PROXY_COUNT`, so that password attempts are counted for each visitor and not for the proxy. Each API container counts on its own.

## Find files

- `GET /v1/search?name=report` finds any part of a name in the user's files and in everything shared with them.
- `GET /v1/nodes?section=recent` lists the files a user uploaded, changed or opened. `section=starred` lists what they marked with `PUT /v1/nodes/:id/star`.

## Change the owner

- A user offers an item with `POST /v1/ownership-invitations`, and the other user accepts, declines or lets it wait. The new owner needs enough space. A folder takes everything inside it along, but the items inside keep their owners.
- When a user leaves your app, suspend them and call `POST /v1/users/:id/transfer` from your backend with the `toExternalId` of the new owner. It moves everything the user owns at once, without an invitation. They keep only what other people share with them. A very large drive can take a while: about 30 seconds for 100,000 items in our test, so give the request a long timeout.

## Storage

Filegrove keeps files in Amazon S3, or in a server with the same API. Docker Compose starts [SeaweedFS](https://github.com/seaweedfs/seaweedfs). For your own bucket:

- Set the `STORAGE_*` variables from [.env.example](.env.example).
- Use a private bucket without versioning. Otherwise storage keeps the bytes of deleted files.
- On Amazon S3, allow these actions: `s3:PutObject`, `s3:GetObject`, `s3:DeleteObject`, `s3:ListBucket`, `s3:AbortMultipartUpload` and `s3:ListMultipartUploadParts`.
- Allow `PUT` from your web origins in the CORS rules of the bucket.
- Add a lifecycle rule that deletes incomplete multipart uploads after 8 days. An upload lasts 7 days.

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

Read [AGENTS.md](AGENTS.md) before changing code.

## License

[MIT](LICENSE)
