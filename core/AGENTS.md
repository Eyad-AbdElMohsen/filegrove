# Filegrove agent guide

Filegrove is a self-hosted file service (a Google Drive-like backend) that developers run next to their own app. NestJS 12, TypeScript 6, ESM, PostgreSQL 16, TypeORM. These rules apply to people and agents alike.

The code must be simple, readable and well structured. When two solutions are both correct, take the one that is easier to read.

## How we work

- One implementation step at a time. Finish, review and commit a step before starting the next one.
- Ask the owner when a decision is missing. If the work depends on the answer, stop and wait. Never guess and move on.
- Before coding, write a short brief: goal, files to add, done condition.
- Write code and tests together. A behaviour rule without a test is not finished.
- Before handing off, run `npm run check` and `npm test`, and report the real results.
- Another reviewer, not the author, reviews every step against this file. Changes to permissions, transactions or locks get their own focused review.
- Commit each reviewed step as small, focused commits that pass every check. Messages use the imperative: `Add user tokens`. Do not add `Co-Authored-By` or any other attribution line.
- Never push, publish or create a remote repository without the owner's request. Any remote stays private until the owner says otherwise.
- Code, comments, commits and docs are in English.
- Update this file and `README.md` in the same change when a rule, command or folder changes.
- Update `../docs/filegrove-for-ai.md` in the same change when a route, field, error code or setting changes. AI assistants integrate Filegrove from that file alone, so it must match the code. Its React part follows `src/public.ts` of Filegrove UI.

## Structure

```text
src/
  main.ts, app.module.ts
  config/      environment, database, migrations
  common/      errors, guards, decorators, pagination
  modules/
    <feature>/
      <feature>.module.ts
      controllers/  services/  queries/  entities/  dtos/
      types/  enums/  constants/  jobs/  utilities/
test/          tests that need the running app or a real database
docs/          the integration guide that developers give to an AI assistant
demo/          a small page and backend that use the API, in plain JavaScript without a build
```

`storage` is the only feature that talks to S3. Others use its `StorageProvider`, and it knows nothing about users, folders or permissions. `schedules` starts repeating jobs.

Create a folder only when it has a file to hold.

`files` is one feature with several parts, so it holds a module per part: `files/<part>/<part>.module.ts`. `files/data` owns the tables and queries that the other parts share, `files/permissions` decides roles, `files/nodes` browses and organizes, `files/sharing` manages roles and link access, `files/share-links` serves view-only links, `files/ownership` changes owners, `files/search`, `files/stars` and `files/recents` help users find items, `files/trash` covers trash, removal and deletion, `files/uploads` takes new files and deletes unused bytes, `files/downloads` hands out files and builds zips, `files/quota` limits and lists what a user stores, and `files/audit` records history and lists it for the host app.

| Layer      | Does                                                             | Never does                             |
| ---------- | ---------------------------------------------------------------- | -------------------------------------- |
| Controller | Accepts a validated DTO, calls one service, returns the response | Business rules, SQL, repository access |
| Service    | Business rules, order of steps, transaction boundary             | Large SQL, HTTP details                |
| Query      | SQL and recursive CTEs, returns typed rows                       | Business decisions                     |
| Provider   | Talks to an external system such as storage                      | Knows about folders or permissions     |

- Dependencies go one way: controller, service, query. Never backwards.
- A new responsibility gets its own file, and its own layer if needed. Do not add it to an existing file because that file is nearby.
- A service covers one operation or a small related group. ESLint warns at 300 lines: split the file if it does more than one job.

## File names

Every file is `kebab-case.<kind>.ts` inside the matching folder. ESLint enforces the name everywhere and the folder in `common/` and `modules/`. Only `src/main.ts` has no kind.

| Content                             | File                                      | Folder                                              |
| ----------------------------------- | ----------------------------------------- | --------------------------------------------------- |
| Module                              | `trash.module.ts`                         | feature root                                        |
| Controller                          | `trash.controller.ts`                     | `controllers/`                                      |
| Service                             | `restore.service.ts`                      | `services/`                                         |
| SQL and CTEs                        | `node-ancestors.query.ts`                 | `queries/`                                          |
| Entity                              | `node.entity.ts`                          | `entities/`                                         |
| Request or response body            | `create-folder.dto.ts`                    | `dtos/`                                             |
| Type or interface                   | `effective-role.type.ts`                  | `types/`                                            |
| Enum                                | `node-type.enum.ts`                       | `enums/`                                            |
| Constant                            | `node-limits.constant.ts`                 | `constants/`                                        |
| Pure function                       | `next-available-name.utility.ts`          | `utilities/`                                        |
| Command run by npm                  | `migrate-queue.script.ts`                 | beside its config                                   |
| Background job                      | `trash-cleanup.job.ts`                    | `jobs/`                                             |
| Guard, decorator, filter, exception | `api-key.guard.ts`                        | `guards/`, `decorators/`, `filters/`, `exceptions/` |
| Storage provider                    | `s3-storage.provider.ts`                  | `providers/`                                        |
| Config                              | `environment.config.ts`                   | `config/`                                           |
| Migration                           | `1766570000000-create-users.migration.ts` | `config/database/migrations/`                       |
| Unit test                           | `next-available-name.utility.spec.ts`     | beside the code                                     |
| Integration test                    | `restore.e2e-spec.ts`                     | `test/<feature>/`                                   |

- One class or enum per file. The name says what is inside: no `helper`, `misc`, `common.utility` or `index` files.

## Types

- Everything is typed. No `any`, no `@ts-ignore`, no non-null `!`. Use `unknown` and narrow it.
- Named types and interfaces live only in `.type.ts` files, and enums only in `.enum.ts` files. Never declare them inside a service, controller or query.
- Every named function and method declares its return type.
- Raw SQL results have a named row type. `bigint` is read as a number, so cast every `SUM` back to `bigint`, or it arrives as a string.
- Do not cast to silence the compiler. Fix the type.

## Validation

- Check the shape of input in DTOs with `class-validator`: format, length, range, array size, uniqueness, allowed values. The global pipe rejects unknown fields.
- Every array in a DTO has a maximum size. Every Filegrove id is validated with `@IsId()` or `@IsIdList()`. Only `externalId`, which the host app chooses, is free text.
- Services check only what needs data: permissions, quota, conflicts, current state. Do not repeat a DTO check in a service.
- Database constraints protect every invariant that must hold under concurrency.

## Database

- Tables and columns are `camelCase`, the same as in TypeScript, with plural table names. Quote them in raw SQL: `"treeOwnerId"`.
- No query inside a loop, and no `Promise.all` that runs one query per item. That is N+1. Read and write in sets: `= ANY($1)`, `unnest`, joins or CTEs.
- Tests for list and bulk operations assert that the query count does not grow with the number of items.
- Select only the columns you need. Every list has a limit and cursor pagination with a stable tie-breaker.
- Recursive CTEs live in `.query.ts` files, stop at the depth limit, and have a comment explaining why they are written that way.
- Always pass values as parameters. Never build SQL from input.
- A write that touches more than one row or table runs in one transaction, opened in the service. No storage, Redis or HTTP call happens inside it.
- Take drive locks through `DriveLocksService`, all in one call.
- Lock order is always: drives sorted by tree owner id, then the request id of an upload, then user quotas sorted by id, then rows. Read state again after waiting for a lock.
- A read that checks a role and then loads data runs both in one `REPEATABLE READ` transaction.
- Schema changes go through migrations only. `synchronize` stays off. Never edit a released migration. Name every constraint and index, and give each foreign key an index when it is queried or cascades.
- A large new query comes with `EXPLAIN (ANALYZE, BUFFERS)` output from a large dataset.

## Errors, security and logs

- Throw `AppException` with an `ErrorCode`. Clients depend on the code, so never rename a released one.
- Do not catch an error only to log it or hide it. Catch it when you can handle it.
- Never leave a promise without `await` or explicit handling.
- Every route needs a user token unless it says otherwise with `@ApiKeyAccess()` or `@PublicAccess()`.
- Permission logic lives in one place, and every read path uses it: lists, search, recents, downloads and links.
- An item the user may not see returns "not found", so ids do not leak.
- Never log tokens, passwords, API keys or signed URLs. No secrets in the repo or in default values. The `local-only` values in `compose.yaml` and `.env.example` are the only exception.

## Readability

- A function does one thing, and its name says what. Return early instead of nesting.
- Names are full words: `parentFolder`, not `pf`. Booleans read as a question: `isTrashed`, `canEdit`.
- No magic numbers or strings. Name them in a constant or an enum.
- No flag arguments that switch what a function does. Write two functions.
- Comments explain why, not what. No commented-out code, and no TODO without an issue.
- Leave a blank line between class members and between logical steps.
- Add an interface only when it has two real implementations. No CQRS, event bus or generic base classes.
- Add a dependency only when it clearly beats a few lines of our own code. Check the official `@nestjs/*` packages first.
- Do not write code for a feature we have not started.

## Technical notes

- The project is ESM: relative imports end in `.js`, and `import.meta.dirname` replaces `__dirname`.
- Tests run on Vitest, so mocks are `vi.fn()`.
- Link access and share links are checked on every read: whoever turned them on must be active and still an editor by their own role. `SharersService` decides that. Nothing has to switch links off.
- The id of a folder with link access is enough to open it, so never return a `parentId` to someone without a role of their own there. Use `HiddenParentsService`.
- Managing how an item is shared uses `requireOwnRole`, so people who only have the link cannot do it.
- Reads for signed-in users return a `NodeView`: the node with what this user may do. `NodeViewsService` builds it for a whole page at once and hides parent ids. A rule it shows and the check that enforces it share one function, such as `canTakeFromParent`. Signed-in people who only have the link see the owner's name, and public visitors do not.
- `NodeAccessQuery` decides roles. Lists that collect items from many places use `VISIBLE_NODE_CONDITION`, which follows the same rules. Change both together.
- An ownership invitation is a row only while it waits for an answer. Trash and a new owner delete it. A suspension or a lost role only pauses it, like links, so it is checked on every read. A new offer of the item replaces a paused one.
- A new `fileId` means new content, so it also detects conflicts. Content is never changed in place.
- Storage keys are `files/<fileId>` and `zips/<fileId>` and never change. The tree lives only in the database: S3 has no real folders, so keys that follow it would mean copying every file on a move, and signed URLs would show folder names.
- Bytes are never deleted inside a request. The transaction that makes them useless adds a row to `storageDeletions`, and a job deletes them.
- Used space is the sum of `nodes.sizeBytes` by owner plus open uploads. There is no counter to keep in sync. Take space only through `QuotaService`.
- Files leave storage only through signed URLs from `FileUrlsService`, which decides what a browser may show. The API never sends file bytes itself. Neither files nor answers of the API may stay in the browser cache.
- A client can repeat the start of an upload with the same `requestId`. The upload that exists is found under a lock and before the quota check, or the repeat would count its own space and be refused.
- Every upload is multipart, also with one part, so its URLs stop working when it is complete and nobody can overwrite the file.
- Integration tests start their own PostgreSQL and SeaweedFS containers, so Docker must be running. The files share one database and run in parallel, so every test creates its own users.
- Background jobs run on BullMQ with its PostgreSQL backend, so there is no Redis. Its tables live in the schema `bullmq` and come from `npm run migration:deploy`.
- The UI generates its types from `/docs-json`. Mark an input that has a default with `@ApiPropertyOptional()`, or clients must always send it.
- NestJS docs for this version: https://docs.nestjs.com/llms.txt
