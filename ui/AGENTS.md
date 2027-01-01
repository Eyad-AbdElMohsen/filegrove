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
  public-types.ts        the types that both of them offer
  filegrove.tsx          the drive of a user
  filegrove-provider.tsx the connection, for apps with components of their own
  filegrove-shared.tsx   what a link shows without an account
  messages/              texts in every language
  shared/                what two or more features use
  features/<feature>/
    index.ts             what other features may use
    ui/  hooks/  services/  utils/  constants.ts  types.ts
test/
  setups/  mocks/        for the tests beside the code
  e2e/                   browser tests with the playground and a real core
  host/                  tests of what is released: the package in another app, and the shared page
```

[RULES.md](RULES.md) says how code in `src/` is written: what belongs in which folder, what may import what, how files are named and how long they get. Read it before you add a file. ESLint checks most of it.

| Feature          | What the user does with it                                            |
| ---------------- | --------------------------------------------------------------------- |
| `drive`          | Uses the whole drive. Puts the other features together on one page    |
| `items`          | Nothing by itself: what an item is, how it is loaded, shown, changed  |
| `file-list`      | Sees the items of a place, selects them and opens their menu          |
| `arranging`      | Sorts the items of a place, and shows only one type of them           |
| `clipboard`      | Cuts items, and pastes them into another folder                       |
| `details`        | Reads about one item in a drawer beside the list                      |
| `folder-tree`    | Opens folders from the sidebar, and drops items on them               |
| `shortcuts-help` | Sees what the keyboard can do                                         |
| `folder-path`    | Sees where they are, and goes back to a folder above                  |
| `sections`       | Goes to another section                                               |
| `search`         | Finds items by name                                                   |
| `drag-drop`      | Drags items into a folder, and files from the computer into the drive |
| `create-folder`  | Creates a folder, also around items that are selected                 |
| `rename`         | Renames an item                                                       |
| `move`           | Moves items without dragging                                          |
| `star`           | Stars an item                                                         |
| `trash`          | Moves items to the trash and back, deletes them, leaves them          |
| `uploads`        | Uploads files and folders, and replaces a file                        |
| `downloads`      | Downloads a file, or several items as a zip                           |
| `preview`        | Looks at files without downloading them                               |
| `sharing`        | Shares an item with people, or with everyone who has its link         |
| `share-links`    | Creates links with a password or a last day                           |
| `ownership`      | Gives an item to someone else                                         |
| `storage`        | Sees how much space is used                                           |
| `visiting`       | Opens a link without an account                                       |

## Types

- No `any`, no `@ts-ignore`, no non-null `!`. Use `unknown` and narrow it. Do not cast to silence the compiler.
- Every named function declares its return type.
- Use unions of strings instead of enums.
- Types of requests, answers and failures come from `@filegrove/sdk`. Never repeat them here.

## Components and hooks

- Function components only, with a named export.
- Build menus, dialogs, tables and other controls with React Aria Components. Never make a `div` clickable.
- Wrap a React Aria component in `shared/ui` when a second place needs the same look.
- Derive values while rendering. An effect is only for talking to something outside React, and says in a comment what that is.
- Do not add `useMemo` or `useCallback` without a reason you can name.
- Every list and screen handles loading, empty, failed and full.

## State and requests

- Everything that comes from core lives in TanStack Query. Never copy it into other state.
- `useLocation` holds the place on screen. The app can own it, so change it only through `navigate`.
- Query keys come from the `constants.ts` of a feature, and hooks are the only place that uses them.
- State stays in the component that needs it. Context is for what the whole drive shares. There is no store library.
- Only stars change on screen before core answers. Everything else waits.
- Send changes of items through `useNodeChange`, which does the next rule for you and tells the app through `onChange`. Only stars have a hook of their own.
- What the app is told has ids and codes only. Never add names, passwords, tokens or links to `onChange` or `onError`.
- Uploads go on without a component, so `UploadQueue` holds them outside of React. `useUploadItems` reads them, and `useUploadQueue` changes them.
- Core has no order or filter for lists. `useArrangedNodes` loads the whole list for them, so it only does that when the user asks for one.
- `useKeptChoice` keeps small choices in the browser, such as the grid. Names, tokens and links never go there.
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
- The look comes from the name: the deep sidebar in `band.module.css`, and the blocks and leaves of `Grove`. Without `--fg-accent` it wears the brand: cobalt, soil and lime. With one, it follows that colour.
- Items have solid pictures of our own, in `node-pictures.ts` of `items`. Line icons are for actions and sections. Leave out tinted tiles, lines between rows and outlines that say nothing.
- Use logical properties: `margin-inline-start`, never `margin-left`. Stylelint enforces it.
- The layout follows the width of the drive with `@container filegrove`, never the window with `@media`.
- Style states through the `data-*` attributes of React Aria.

## Languages

- No text outside `src/messages`. English and Arabic are written in the same change.
- Everything else is in English: code, comments, tests, demo data, documentation and commits. Arabic letters are only in `src/messages/arabic.ts`, and tests take Arabic text from there.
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
