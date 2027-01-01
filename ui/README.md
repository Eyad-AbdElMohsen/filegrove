# Filegrove for React

A React file manager component, like Google Drive inside your app. Your users get folders, file uploads, sharing, links, previews, search and trash. It is open source and self-hosted, and the files stay in storage that you choose.

```bash
npm install @filegrove/sdk @filegrove/react
```

![The drive inside an app](https://raw.githubusercontent.com/Eyad-AbdElMohsen/filegrove/main/docs/images/drive.png)

```tsx
import { Filegrove } from '@filegrove/react';
import '@filegrove/react/styles.css';

export function FilesPage({ userId }: { userId: string | number }) {
  return (
    <div style={{ height: '100vh' }}>
      <Filegrove key={userId} />
    </div>
  );
}
```

That is the whole page. It needs React 19, [the server of Filegrove](https://github.com/Eyad-AbdElMohsen/filegrove#readme), which runs in Docker, and one route in your backend that says who is signed in. **[Get started](https://github.com/Eyad-AbdElMohsen/filegrove/blob/main/docs/get-started.md)** shows all of it in four steps.

> Show it only while someone is signed in, and keep the `key`. Without it, the next person on the same page could see and change the files of the last one, for up to 15 minutes.

**Do you work with an AI assistant?** Tell it to read `node_modules/@filegrove/react/filegrove-for-ai.md`. It has all the steps, the rules and the API.

## What else it can do

| You want to                             | Read                                                                                                                                     |
| --------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------- |
| Change colours, texts or language       | [Fit the drive into your app](https://github.com/Eyad-AbdElMohsen/filegrove/blob/main/docs/customize-the-drive.md)                       |
| See every setting                       | [All settings](https://github.com/Eyad-AbdElMohsen/filegrove/blob/main/docs/customize-the-drive.md#all-settings)                         |
| Use it in Vue, Angular or a plain page  | [Without React](https://github.com/Eyad-AbdElMohsen/filegrove/blob/main/docs/customize-the-drive.md#without-react)                       |
| Use the files in components of your own | [Build your own screens](https://github.com/Eyad-AbdElMohsen/filegrove/blob/main/docs/your-own-screens.md)                               |
| Show links inside your app              | [Your own page for links](https://github.com/Eyad-AbdElMohsen/filegrove/blob/main/docs/sharing-and-links.md#show-links-on-your-own-page) |
| Find out why something does not work    | [When something goes wrong](https://github.com/Eyad-AbdElMohsen/filegrove/blob/main/docs/when-something-goes-wrong.md)                   |

## Develop

This is for the code in [the repository](https://github.com/Eyad-AbdElMohsen/filegrove), not for an app that uses the package.

1. In `../core`, run `docker compose up -d --build --wait api`.
2. In `../sdk`, run `npm ci` and `npm run build`. Repeat the build after you change it.
3. Here, run `npm ci` and `npm run dev`, and open http://localhost:5173. Add `?user=sara&locale=ar` to start as someone else or in Arabic. `/shared.html` is an own page for links.

| Command                | Does                                                    |
| ---------------------- | ------------------------------------------------------- |
| `npm run check`        | Format, lint, types and build                           |
| `npm test`             | Tests with a mocked core                                |
| `npm run test:e2e`     | Browser tests with the playground and the running core  |
| `npm run test:package` | The packed package inside another app                   |
| `npm run build:shared` | Builds the page for links that core serves at `/shared` |

If core runs elsewhere, set `FILEGROVE_URL` and `FILEGROVE_API_KEY`.

The rules for the code are in [AGENTS.md](https://github.com/Eyad-AbdElMohsen/filegrove/blob/main/ui/AGENTS.md) and [../AGENTS.md](https://github.com/Eyad-AbdElMohsen/filegrove/blob/main/AGENTS.md).

## License

MIT
