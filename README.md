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

If a port is taken, set `API_PORT` or `DATABASE_PORT`.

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

## Develop

You need Node.js 24 and Docker.

```bash
npm ci
cp .env.example .env
docker compose up -d database
npm run migration:run
npm run start:dev
```

| Command                    | What it does                                                    |
| -------------------------- | --------------------------------------------------------------- |
| `npm run migration:run`    | Build, then update the tables of Filegrove and of its job queue |
| `npm run migration:deploy` | The same without the build, for a server                        |
| `npm run check`            | Format check, lint, type check and build                        |
| `npm test`                 | Unit and integration tests. Starts its own PostgreSQL container |
| `npm run test:unit`        | Unit tests only, without Docker                                 |

Read [AGENTS.md](AGENTS.md) before changing code.

## License

[MIT](LICENSE)
