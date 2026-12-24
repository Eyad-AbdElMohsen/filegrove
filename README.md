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

`compose.yaml` is for local use. Its password, API key and token secret are public, so do not deploy it as it is.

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

## Upload a file

1. `POST /v1/uploads` with the name and the exact size. The answer has a part size and a signed URL for each part.
2. Cut the file into parts and send each one with `PUT` to its URL. The bytes go straight to storage.
3. For more than 100 parts, or when a URL has expired, call `POST /v1/uploads/:id/parts`.
4. Call `POST /v1/uploads/:id/complete`. The file appears in its folder. You can repeat the call safely.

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
