# Filegrove UI agent guide

The rules in [../AGENTS.md](../AGENTS.md) apply here too, so read them first.

Filegrove UI is a React component that puts the file drive of [core](../core) into any app. React 19, TypeScript 6, Vite 8, CSS Modules, React Aria Components, TanStack Query.

A frontend developer who opens the code for the first time should find nothing clever.

## How we work

- Look at every new screen in a browser: wide and narrow, English and Arabic, light and dark, with the keyboard only.
- Before handing off, run `npm run check`, `npm test` and `npm run test:e2e`.
- Tokens, permissions, public links and deleting get their own focused review.

## Structure

```text
playground/              a small app that uses the component, for development and as an example
shared-page/             the ready page for links, which core serves at `/shared`
src/
  public.ts              everything a React app can import, and nothing else
  mount.ts               the same for apps without React, built as one script
  filegrove.component.tsx         the drive of a user
  filegrove-provider.component.tsx  the connection, for apps with components of their own
  filegrove-shared.component.tsx  what a link shows without an account
  types/                 types of the public API
  connection/            the client of the SDK, one for each user
  common/                what several features share
  i18n/                  texts in every language
  features/<feature>/
    components/  hooks/  services/  utilities/  constants/  types/
test/
  setups/  mocks/        for the tests beside the code
  e2e/                   browser tests with the playground and a real core
  host/                  tests of what is released: the package in another app, and the shared page
```

Create a folder only when it has a file to hold.

| Layer     | Does                                                      | Never does                              |
| --------- | --------------------------------------------------------- | --------------------------------------- |
| Component | Renders and handles interaction                           | Requests, comparing roles, longer logic |
| Hook      | Connects React to queries, changes and services           | Renders                                 |
| Service   | Work with several steps or with a memory, such as uploads | Knows about React                       |
| Utility   | Calculates something from its input                       | Changes or remembers anything           |

- Dependencies go one way: component, hook, service, utility.
- A feature uses the components and hooks of another feature, never its services, utilities or constants. What two features need moves to `common/`.
- A new responsibility gets its own file. ESLint warns at 200 lines: split the file if it does more than one job.

## File names

Every file is `kebab-case.<kind>.ts` inside the matching folder. ESLint enforces it in `src/`.

| Content              | File                               | Folder               |
| -------------------- | ---------------------------------- | -------------------- |
| Component            | `folder-table.component.tsx`       | `components/`        |
| Styles               | `folder-table.module.css`          | beside the component |
| Hook                 | `use-folder.hook.ts`               | `hooks/`             |
| Context              | `filegrove.context.ts`             | `contexts/`          |
| Layout of React Aria | `node-table.layout.ts`             | `layouts/`           |
| Service              | `upload-queue.service.ts`          | `services/`          |
| Pure function        | `format-file-size.utility.ts`      | `utilities/`         |
| Constant             | `page-size.constant.ts`            | `constants/`         |
| Type                 | `node-action.type.ts`              | `types/`             |
| Unit test            | `format-file-size.utility.spec.ts` | beside the code      |
| Browser test         | `folder-table.e2e-spec.ts`         | `test/e2e/`          |

- One component per file. No `index`, `helper`, `misc` or `utils` files.
- Relative imports end in `.js`, so the published types work in every app.

## Types

- No `any`, no `@ts-ignore`, no non-null `!`. Use `unknown` and narrow it. Do not cast to silence the compiler.
- Named types live only in `.type.ts` files. The props of a component that nobody else needs can stand in its signature.
- Every named function declares its return type.
- Use unions of strings instead of enums.
- Types of requests, answers and failures come from `@filegrove/sdk`. Never repeat them here.

## Components and hooks

- Function components only, with a named export.
- Build menus, dialogs, tables and other controls with React Aria Components. Never make a `div` clickable.
- Wrap a React Aria component in `common/components` when a second place needs the same look.
- Derive values while rendering. An effect is only for talking to something outside React, and says in a comment what that is.
- Do not add `useMemo` or `useCallback` without a reason you can name.
- Every list and screen handles loading, empty, failed and full.

## State and requests

- Everything that comes from core lives in TanStack Query. Never copy it into other state.
- `useLocation` holds the place on screen. The app can own it, so change it only through `navigate`.
- Query keys come from one constant per feature, and hooks are the only place that uses them.
- State stays in the component that needs it. Context is for what the whole drive shares. There is no store library.
- Only stars change on screen before core answers. Everything else waits.
- Send changes of items through `useNodeChange`, which does the next rule for you and tells the app through `onChange`. Only stars have a hook of their own.
- What the app is told has ids and codes only. Never add names, passwords, tokens or links to `onChange` or `onError`.
- Uploads go on without a component, so `UploadQueueService` holds them outside of React. `useUploadItems` reads them, and `useUploadQueue` changes them.
- After a change, invalidate every list it may touch. A list too many is better than old data.
- Every request goes through [the SDK](../sdk/README.md): `useDrive` for users, and `VisitorClient` for links. It holds the token, tries again when that makes sense, and throws `FilegroveError`. So queries here never retry. If the SDK lacks something, add it there.
- A client belongs to one user. When someone else signs in, `ConnectedDrive` starts again with a new one, so nothing of the last user stays.
- `useDriveChanges` loads the lists again after every change of the client, also when a component of the app made it.
- Core decides what is allowed. The UI hides actions that would always fail, through one function, and explains the refusals that remain. For items that function is `getNodeActions`.

## Styles

- CSS Modules only. Every selector starts from a class, so nothing reaches the page of the app.
- `filegrove-frame.module.css` undoes what an app does to plain elements. Set margins, borders and fonts in the class of the component.
- Use the variables of `filegrove-frame.module.css`. No fixed colours in other files.
- An app can set the `--fg-*` variables. Their names and meaning are public. Ours start with `--_`.
- The look comes from the name: the deep sidebar in `band.module.css`, the trees of `Grove`, and the leaf corners of the main button. It follows `--fg-accent`, so an app changes it with one colour.
- Items have solid pictures of our own, in `node-pictures.constant.ts`. Line icons are for actions and sections. Leave out tinted tiles, lines between rows and outlines that say nothing.
- Use logical properties: `margin-inline-start`, never `margin-left`. Stylelint enforces it.
- The layout follows the width of the drive with `@container filegrove`, never the window with `@media`.
- Style states through the `data-*` attributes of React Aria.

## Languages

- No text outside `src/i18n`. English and Arabic are written in the same change.
- Everything else is in English: code, comments, tests, demo data, documentation and commits. Arabic letters are only in `src/i18n/constants/arabic.constant.ts`, and tests take Arabic text from there.
- Texts with values are functions, so each language can order and count in its own way.
- Put names of files and people in `<bdi>`, because they can be in the other direction.
- Format numbers, dates and sizes with `Intl` and the language of the drive.
- Mirror icons that point somewhere, such as arrows. Leave the others.

## Security

- Tokens, passwords and signed URLs stay in memory. Never put them in logs, events, addresses or browser storage.
- Never render HTML from a file name, a message or an answer.
- Show files only through the signed URLs of core, which leave out types that can run code. Frames get a `sandbox`, except for PDF, where the viewers of browsers do not allow it.

## Readability

- Every dependency reaches the users of each app, so think twice before you add one.
- Extract something shared at its second real use, not before.

## Technical notes

- Tests beside the code run in jsdom with MSW as core. Anything about size, scrolling, focus order or dragging belongs in a browser test.
- React Aria is a detail. The public API is `src/public.ts`, `src/mount.ts`, their types, the `--fg-*` variables and the names of the messages.
- Menus and dialogs render inside the drive through `PortalProvider`, so they get its colours and direction. React Aria still marks it as `UNSAFE`.
- Core tells only by refusing whether a role or an item in the trash depends on a folder above, so the menu shows those actions and the refusal is explained.
- `eslint-plugin-jsx-a11y` does not support ESLint 10. React Aria and the axe checks in the browser tests cover it.
