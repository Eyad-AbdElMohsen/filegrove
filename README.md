# Filegrove

A self-hosted file drive for your app: folders, uploads, sharing, links, search and trash.

> Not released yet. The API can still change.

| Part                   | What it is                                                        |
| ---------------------- | ----------------------------------------------------------------- |
| [core](core/README.md) | The backend: a REST API with PostgreSQL and S3-compatible storage |
| [ui](ui/README.md)     | The drive as a React component, in English and Arabic             |

Your app keeps its own accounts. Use both parts, or only core with a frontend of your own.

## Try it

You need Docker and Node.js 24.

```bash
cd core
docker compose up -d --build --wait api
cd ../ui
npm ci
npm run dev
```

Open http://localhost:5173. Add `?user=sara&locale=ar` to start as someone else or in Arabic.

## Add it to your app

Give [docs/filegrove-for-ai.md](docs/filegrove-for-ai.md) to an AI assistant, or follow the READMEs of [core](core/README.md#connect-your-app) and [ui](ui/README.md#use-it).

Read [AGENTS.md](AGENTS.md) before changing code.

## License

[MIT](LICENSE)
