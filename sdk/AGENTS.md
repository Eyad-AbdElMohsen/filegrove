# SDK agent guide

`@filegrove/sdk` connects an app to core. It has two entries: `DriveClient` in `src/index.ts` for browsers and backends, and `FilegroveClient` in `src/server.ts` for backends only. Read the [guide of the repository](../AGENTS.md) first.

The pages in [docs](../docs/README.md) are the contract. A developer who has never seen Filegrove must get a working files page from [Get started](../docs/get-started.md) alone. Change the page first, then the code.

## Structure

```text
src/
  index.ts      everything a browser may import, and nothing else
  server.ts     everything a backend may import besides
  api/          requests, retries, errors and types of core
  drive/        the drive of one user, and its session
  uploads/      one file on its way to the storage
  server/       tokens, users and the connect route
test/
  utilities/    a network that the unit tests control
  e2e/          the SDK with a real core
  package/      the packed package in an app of its own
```

Files are `kebab-case.<kind>.ts` in the folder of their kind: `constant`, `error`, `service`, `type` or `utility`. ESLint enforces it. A class in a `.service.ts` file that developers use has a name without `Service`, such as `DriveClient`.

## Rules

- No dependencies. Everything here reaches the users of each app.
- Types of requests and answers come from `src/api/generated`, and `ApiClient` checks every path, query and body against them. After core changes, run `npm run api:describe` in `../core` and then `npm run api:types` here. Give a type of core a short name in `model.type.ts`.
- Nothing outside `src/server` may import from it, or from `node:`. The API key must never reach a browser.
- Every failure is a `FilegroveError` with a code. Cancelling is not a failure: it throws the reason of the signal. A wrong argument is a `TypeError`.
- Repeat only what does no harm twice: reads, lookups, saving users, and uploads through their `requestId`. A write without an answer may have worked, so it is never sent again.
- Tokens go to the address of core only, never to the storage, and never into logs, errors or browser storage.
- A method that changes something calls `reportChange`, except stars.
- A setting that is missing or wrong says in its message what to do.
- Before handing off, run `npm run check`, `npm test`, `npm run test:e2e` and `npm run test:package`.
