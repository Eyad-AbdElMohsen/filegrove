# Filegrove core

The backend of [Filegrove](../README.md). It keeps the folders, the names and who may see what, and offers all of it as a REST API. It is written with NestJS, and uses PostgreSQL and any S3-compatible storage.

It is released as the Docker image `ghcr.io/eyad-abdelmohsen/filegrove`. [Get started](../docs/get-started.md) runs it. This page is about its code.

## Look around

You need Docker. This starts core with a small demo page, where Eyad and Ali upload, share and download files:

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

`demo/server.js` plays your backend, and `demo/public/api.js` shows the calls that a frontend makes.

`compose.yaml` is for local use. Its password, API key and secrets are public, so do not deploy it as it is.

## Use it

| You want to               | Read                                                                                                       |
| ------------------------- | ---------------------------------------------------------------------------------------------------------- |
| Add Filegrove to your app | [Get started](../docs/get-started.md). It starts core without the demo, which uses the port of Vite        |
| Understand the idea       | [How it works](../docs/how-it-works.md)                                                                    |
| Call the API yourself     | [The REST API](../docs/rest-api.md)                                                                        |
| Run it on a server        | [Go to production](../docs/go-to-production.md), with [the settings](../docs/go-to-production.md#settings) |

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
