# Filegrove for React

The file drive of [Filegrove](../README.md) as one component. Your users get folders, uploads, sharing, links, search and trash inside your app, in English or Arabic.

![The drive inside an app](../docs/images/drive.png)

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

That is the whole page. It needs React 19, and one route in your backend that says who is signed in. [Get started](../docs/get-started.md) shows both, and how to install the packages.

> Show it only while someone is signed in, and keep the `key`. Without it, the next person on the same page could see and change the files of the last one, for up to 15 minutes.

## What else it can do

| You want to                             | Read                                                                                |
| --------------------------------------- | ----------------------------------------------------------------------------------- |
| Change colours, texts or language       | [Fit the drive into your app](../docs/customize-the-drive.md)                       |
| See every setting                       | [All settings](../docs/customize-the-drive.md#all-settings)                         |
| Use it in Vue, Angular or a plain page  | [Without React](../docs/customize-the-drive.md#without-react)                       |
| Use the files in components of your own | [Build your own screens](../docs/your-own-screens.md)                               |
| Show links inside your app              | [Your own page for links](../docs/sharing-and-links.md#show-links-on-your-own-page) |
| Find out why something does not work    | [When something goes wrong](../docs/when-something-goes-wrong.md)                   |

## Develop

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

The rules for the code are in [AGENTS.md](AGENTS.md) and [../AGENTS.md](../AGENTS.md).

## License

MIT
