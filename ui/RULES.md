# How we write code in `src/`

> **Any developer, junior or senior, can open any file here and understand it in a minute.**

These rules are how we get there. `npm run lint` checks most of them, and a review checks the rest. The last section lists which is which. [AGENTS.md](AGENTS.md) has what is special about this package: React Aria, requests, styles, languages and security.

**Simple beats clever.** When there are two ways to write something, take the one that a new developer understands without asking, even when it is a little longer.

## 1. Folders

```text
src/
  messages/           every text, in English and Arabic
  shared/             what two or more features use
    ui/  hooks/  services/  utils/  constants.ts  types.ts
  features/
    rename/           one folder for each feature
      index.ts        what other features may use
      types.ts
      constants.ts
      ui/
      hooks/
      services/
      utils/
```

A **feature** is one thing the user can do: rename, upload, search. What it needs lives in its folder, so fixing a bug in uploads means opening one folder.

- A feature has only the folders it needs.
- The folders of the layers are flat. There are no folders inside `ui/` or `hooks/`.
- **At most 40 files in a feature.** Tests and styles do not count. Above that, split it by what the user does.
- Code moves to `shared/` when a **second** feature needs it, and not before. `shared/` never knows a feature.

## 2. Layers

| Layer          | Does                                                           | Never imports                         |
| -------------- | -------------------------------------------------------------- | ------------------------------------- |
| `ui/`          | Renders, and passes what the user does to a hook               | `services/`, hooks of TanStack Query  |
| `hooks/`       | Holds state, loads and changes data, decides                   | `ui/`. It has no JSX                  |
| `services/`    | Work outside of React: several steps, a memory, or the browser | `hooks/`, `ui/`, React                |
| `utils/`       | Calculates something from its input, and changes nothing       | every layer above, React, the queries |
| `constants.ts` | Names fixed values                                             | every layer                           |
| `types.ts`     | Describes what several files of the feature pass around        | every layer                           |

```text
ui  →  hooks  →  services  →  the SDK
 └───────┴──────────┴──────→  utils, constants, types
```

A type of React or of a library can be imported everywhere, because it is gone after the build. What a picture or a layout of React Aria needs stands in `ui/` beside the component, even when it is not a component.

**A feature uses another one only through its `index.ts`:**

```ts
// Good: through the front door.
import { useNodeChange } from '../../items/index.js';

// Bad: reaching into another feature.
import { useNodeChange } from '../../items/hooks/use-node-change.js';
```

Features depend on each other in one direction, and never in a circle. `items` is at the bottom, and `drive` is at the top: it uses the others, and only the entry uses it.

A reader has to be able to follow one action from the click to the request:

- **Every hook and every component does something itself.** One that only passes on what it gets is one more file to open.
- **Do not split a hook only to get under the limit.** Split it when it has two jobs, and otherwise make it simpler.
- **One hook shows the whole picture of a page.** `useLocationView` lists what an open place needs, and each part does its own work.

## 3. Files

- **One job for each file.** You can describe it in one sentence. A small helper that only this file uses can stay in it.
- **At most 150 lines of code.** Blank lines and comments do not count, so never remove them to fit. The lists of texts in `messages/` have no limit.
- **The name of the file is what it exports**, in kebab-case: `share-dialog.tsx` has `ShareDialog`, and `use-members.ts` has `useMembers`. A context stands in the file of the hook that reads it.
- **Only named exports.** `index.ts` lists them by name, without `export *`.
- Relative imports end in `.js`, so the published types work in every app.
- The same order everywhere: imports, types, constants, the main export, and below it the small helpers it uses.
- Write named functions with `function`, so they can stand below the code that uses them.

## 4. Functions

- At most 50 lines, without blank lines and comments.
- At most 3 parameters. Pass one object when there are more.
- At most 3 levels of nesting, and 8 branches. Return early. A `switch` counts as one branch.
- Never change a parameter.
- Names are a verb and a noun: `formatFileSize`. Booleans start with `is`, `has` or `can`. Callbacks start with `on`. Constants are `UPPER_CASE`.
- No abbreviations. Units go into the name: `sizeBytes`.

## 5. Plain JavaScript

- Use what everyone knows: `if`, `for...of`, `map`, `filter`, `find`, `some`, `every`.
- No `reduce`, no nested ternaries, and no tricks such as `!!value`.
- Use plain functions and objects. **A class is only for work with a memory that lives outside of React**, such as `UploadQueue` and `Connection`: two drives can be on one page, so that memory cannot be in a module. React Aria also needs one for its layout.

## 6. TypeScript

- No `any`, no `as unknown as`, no `!`. Fix the types instead.
- Write shapes with `type`, not with `interface`.
- A type that one file uses stays in that file. What a whole feature uses stands in its `types.ts`.
- When the result of a hook goes down as a prop, export its type beside the hook, such as `DriveNavigation`.

## 7. Components and hooks

- A component shows things. With more than about three `useState` or `useEffect`, move them into a hook.
- The props are one type named `<Component>Props`, above the component.
- Handle loading, empty and failed first, and return early.
- A hook has one concern, and returns an object with clear names.
- Every `useEffect` says in a comment why it exists.

## 8. Spacing and comments

- A blank line before `return`, after declarations, and around every block. Always braces.
- An export has a comment when its name does not say enough: one or two plain sentences about what it is for.
- Inside the code, a comment says why, and never what.

## 9. Tests

- Every function in `utils/` that decides something has a test beside it: `get-listed-ids.ts` and `get-listed-ids.spec.ts`. It gives a value and checks the answer, without mocks.
- What a user does with a feature is tested through its component, with MSW as core. Anything about size, scrolling, focus order or dragging is tested in a browser.
- The name of a test is a plain sentence about what the user gets.

## 10. What checks what

| Rule                                                                    | Checked by |
| ----------------------------------------------------------------------- | ---------- |
| Length of files and functions, parameters, nesting, branches            | lint       |
| What a layer imports, and features through `index.ts`                   | lint       |
| No JSX outside of `ui/`, no React in `services/` and `utils/`           | lint       |
| No `reduce`, nested ternaries, `any`, `as unknown as`, `!`, `interface` | lint       |
| Names of files and folders, named exports, blank lines, braces          | lint       |
| A text is there in both languages                                       | typecheck  |
| One job, clear names, size of a feature, no circles between features    | review     |
| Comments, tests of new decisions, no code that only passes things on    | review     |

When a limit keeps getting in the way of clear code, change the rule here, for everyone. Do not work around it in one file.
