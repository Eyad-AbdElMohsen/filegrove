# Filegrove UI

The file drive of [Filegrove core](https://github.com/Eyad-AbdElMohsen/filegrove) as a React component. Your users get folders, uploads, sharing and search inside your app, in English or Arabic.

> In development. Not published yet.

## Use it

You need a running core, and React 19.

```tsx
import { Filegrove } from '@filegrove/react';
import '@filegrove/react/styles.css';

export function FilesPage() {
  return (
    <Filegrove
      key={user.id}
      apiUrl="https://files.example.com"
      getToken={async () => {
        const response = await fetch('/api/filegrove-token', {
          method: 'POST',
        });
        const { token } = await response.json();
        return token;
      }}
    />
  );
}
```

`getToken` calls your own backend. It knows who is signed in, holds the API key of core, and asks core for a token with `POST /v1/users/:id/tokens`. The component asks for a new one when it expires.

| Setting            | Needed | Meaning                                                             |
| ------------------ | ------ | ------------------------------------------------------------------- |
| `apiUrl`           | Yes    | Address of core, without `/v1`                                      |
| `getToken`         | Yes    | Returns a new user token                                            |
| `locale`           | No     | `en` (default) or `ar`                                              |
| `messages`         | No     | Your own words for single texts                                     |
| `theme`            | No     | `system` (default), `light` or `dark`                               |
| `location`         | No     | The place to show, if your app keeps it in its address              |
| `onLocationChange` | No     | Gets the new place when the user opens a section, folder or search  |
| `onError`          | No     | Gets the code and HTTP status of failed requests, for your own logs |

Change the `key` when another user signs in. That removes everything the last user has seen.

Without `location`, the drive navigates by itself. With it, the drive shows what you pass, so change it in `onLocationChange`. It is an object with a `section`, and sometimes a `folderId` and a `search`. All are strings, so they fit in the address of your page.

Uploads go on while the user opens other folders, but they end when the component leaves the page. If your app has other pages, keep it mounted when that matters.

Core must allow the address of your app in `ALLOWED_ORIGINS`. Files go straight from the browser to the storage of core, so that must allow your address too.

If your app has a Content Security Policy, allow the address of the storage in `connect-src`, `frame-src`, `img-src` and `media-src`, and the address of core in `connect-src`.

## Change the look

The drive fills its parent, so give that a height. Set any of these on an element around it:

```css
.files-page {
  --fg-accent: #7a3cff;
  --fg-radius: 4px;
  --fg-font: 'Inter', sans-serif;
}
```

`--fg-background`, `--fg-surface`, `--fg-text`, `--fg-text-muted`, `--fg-border`, `--fg-accent`, `--fg-on-accent`, `--fg-hover`, `--fg-selected`, `--fg-danger`, `--fg-radius`, `--fg-font`

## Develop

1. In the folder of core, run `docker compose up -d --build --wait api`.
2. Here, run `npm install` and `npm run dev`, and open http://localhost:5173. Add `?user=sara&locale=ar` to start as someone else or in Arabic.

| Command                | Does                                                        |
| ---------------------- | ----------------------------------------------------------- |
| `npm run check`        | Format, lint, types and build                               |
| `npm test`             | Tests with a mocked core                                    |
| `npm run test:e2e`     | Browser tests with the playground and the running core      |
| `npm run test:package` | The packed package inside another app                       |
| `npm run api:types`    | Generates the API types again from `openapi/filegrove.json` |

If core runs elsewhere, set `VITE_FILEGROVE_API_URL` and `FILEGROVE_API_KEY`.

The rules for the code are in [AGENTS.md](AGENTS.md).

## License

MIT
