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

`compose.yaml` is for local use. Its database password is public, so do not deploy it as it is.

## Develop

You need Node.js 24 and Docker.

```bash
npm ci
cp .env.example .env
docker compose up -d database
npm run migration:run
npm run start:dev
```

| Command             | What it does                                                    |
| ------------------- | --------------------------------------------------------------- |
| `npm run check`     | Format check, lint, type check and build                        |
| `npm test`          | Unit and integration tests. Starts its own PostgreSQL container |
| `npm run test:unit` | Unit tests only, without Docker                                 |

Read [AGENTS.md](AGENTS.md) before changing code.

## License

[MIT](LICENSE)
