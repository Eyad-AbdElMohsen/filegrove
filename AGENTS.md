# Filegrove agent guide

Filegrove is a self-hosted file drive that developers add to their own app. This repository has all parts of it. These rules apply to people and agents alike. Read this file first, then the guide of the part you change: [core](core/AGENTS.md), [sdk](sdk/AGENTS.md) or [ui](ui/AGENTS.md).

The code must be simple, readable and well structured. When two solutions are both correct, take the one that is easier to read.

## Structure

```text
core/      the backend: a service with a REST API, released as a Docker image
sdk/       the client for backends and browsers, released as an npm package
ui/        the drive as a React component, released as an npm package
openapi/   the description of core's API, written by core and read by the others
docs/      the documentation: a page for each question, and one file for AI assistants
```

- Each part has its own `package.json`, lockfile, tests and version, so it can be released alone. Run npm inside its folder. There is no package at the root.
- Dependencies go one way: `ui` uses `sdk` like any other app does, and `sdk` knows core only through `openapi/filegrove.json`. The image of core has the page for links, which is built from `ui`.
- After a change of the API, run `npm run api:describe` in `core` and `npm run api:types` in `sdk`, and commit the results together. CI fails when they do not match.

## How we work

- One implementation step at a time. Finish, review and commit a step before starting the next one.
- Ask the owner when a decision is missing. If the work depends on the answer, stop and wait. Never guess and move on.
- Before coding, write a short brief: goal, files to add, done condition.
- Write code and tests together. A behaviour rule without a test is not finished.
- Before handing off, run the checks and tests of each part you changed, and report the real results.
- Another reviewer, not the author, reviews every step against these files.
- Commit each reviewed step as small, focused commits that pass every check. Messages use the imperative: `Add user tokens`. Do not add `Co-Authored-By` or any other attribution line.
- Never push, publish or create a remote repository without the owner's request. Any remote stays private until the owner says otherwise.
- Everything in the repository is in English: code, comments, commits, docs, scripts, test names and sample data. Only the translations of the UI may use another language. A test that needs another script writes it with escapes, and a comment says why.
- Update the guides and READMEs in the same change when a rule, command or folder changes.
- `docs/get-started.md` is where every developer starts. A change that adds a step to it needs a very good reason.
- Each page in `docs/` answers one question, in plain words and with a real example first. Add what is new to the page that has its question, not to a README. READMEs only say what a part is and where to read more.
- Update `docs/filegrove-for-ai.md` in the same change when a route, field, error code or setting of core changes, and `docs/connect-route.md` when the route changes. AI assistants and other languages work from them alone, so they must match the code.

## Releases

Only the owner decides to release.

- The image: set the version in `core/package.json`, `docs/compose.yaml`, `docs/go-to-production.md` and `docs/filegrove-for-ai.md`, commit, and push the tag `core-v<version>`. The workflow tests the image with the compose file, and then pushes it for amd64 and arm64.
- After the first image, make it public once in its settings on GitHub. GitHub starts it as private.
- The packages: `sdk` first, because `ui` uses it. `npm publish` builds them.

## Readability

- A function does one thing, and its name says what. Return early instead of nesting.
- Names are full words: `parentFolder`, not `pf`. Booleans read as a question: `isTrashed`, `canEdit`.
- No magic numbers or strings. Name them in a constant, or in an enum in core.
- Comments explain why, not what. No commented-out code, and no TODO without an issue.
- Add a dependency only when it clearly beats a few lines of our own code.
- Do not write code for a feature we have not started.
