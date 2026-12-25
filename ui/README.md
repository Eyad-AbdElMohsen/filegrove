# Filegrove UI

The file drive of [Filegrove core](https://github.com/Eyad-AbdElMohsen/filegrove) as a React component. Your users get folders, uploads, sharing and search inside your app, in English or Arabic.

> In development. Not published yet.

## Use it

You need a running core, and React 19.

Until the package is published, run `npm ci`, `npm run build` and `npm pack` here. Then run `npm install` in your app with the path of the `.tgz` file that this makes.

To let an AI assistant do the work, give it the [integration guide](https://github.com/Eyad-AbdElMohsen/filegrove/blob/main/docs/filegrove-for-ai.md). It covers core and this component.

```tsx
import { Filegrove } from '@filegrove/react';
import '@filegrove/react/styles.css';

/** `user` is who is signed in to your app. */
export function FilesPage({ user }) {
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

`getToken` calls your own backend. It knows who is signed in, holds the API key of core, saves the user in core with `PUT /v1/users/:id`, and then asks for a token with `POST /v1/users/:id/tokens`. Core gives no token to a user it does not know. The component asks for a new one when it expires.

### Your backend

The browser never sees the API key. Your backend asks core for a token with two requests. In an Express app with `requireSignIn` as its own check of the session, that is:

```js
const API_URL = 'https://files.example.com';

app.post('/api/filegrove-token', requireSignIn, async (request, response) => {
  // Take the user from your own session, never from what the browser sends.
  const { id, name } = request.user;
  const userUrl = `${API_URL}/v1/users/${encodeURIComponent(id)}`;

  await callFilegrove(userUrl, 'PUT', { name });
  response.json(await callFilegrove(`${userUrl}/tokens`, 'POST'));
});

async function callFilegrove(url, method, body) {
  const answer = await fetch(url, {
    method,
    headers: {
      'Content-Type': 'application/json',
      'X-API-Key': process.env.FILEGROVE_API_KEY,
    },
    body: body && JSON.stringify(body),
  });

  const result = await answer.json();

  if (!answer.ok) {
    // Such as USER_SUSPENDED, so your app can act on it.
    const { code, message } = result.error;
    throw Object.assign(new Error(message), { code });
  }

  return result;
}
```

### Settings

| Setting            | Needed | Meaning                                                             |
| ------------------ | ------ | ------------------------------------------------------------------- |
| `apiUrl`           | Yes    | Address of core, without `/v1`                                      |
| `getToken`         | Yes    | Returns a new user token                                            |
| `searchUsers`      | No     | Finds people in your app, so users can share with them              |
| `sharePageUrl`     | No     | The page of your app that shows shared links                        |
| `locale`           | No     | `en` (default) or `ar`                                              |
| `messages`         | No     | Your own words for single texts                                     |
| `theme`            | No     | `system` (default), `light` or `dark`                               |
| `location`         | No     | The place to show, if your app keeps it in its address              |
| `onLocationChange` | No     | Gets the new place when the user opens a section, folder or search  |
| `onChange`         | No     | Gets what the user has changed, such as an upload                   |
| `onError`          | No     | Gets the code and HTTP status of failed requests, for your own logs |

Change the `key` when another user signs in. That removes everything the last user has seen.

Without `location`, the drive navigates by itself, and always starts in "My files".

### Keep the open folder in the address

Then people can reload, go back, and send each other the address. Two functions translate between the address and the drive, and your router stays in charge. With React Router:

```tsx
import { Filegrove, parseLocation, setLocation } from '@filegrove/react';
import { useSearchParams } from 'react-router';

const [parameters, setParameters] = useSearchParams();

<Filegrove
  location={parseLocation(parameters)}
  onLocationChange={(location) => {
    setParameters(setLocation(parameters, location));
  }}
/>;
```

They work with `URLSearchParams`, so every router can use them. `setLocation` returns a copy and keeps the parameters of your app. A location has a `section`, and sometimes a `folderId` and a `search`.

`searchUsers` gets what the user types and a signal that ends the search, and returns people as `{ id, name, details }`. `details` is optional and tells people with the same name apart. Return only people whom the user may find, and whom your backend has saved in core with `PUT /v1/users/:id`. Without `searchUsers`, users can change who has access, but cannot add anyone or offer an item to a new owner.

`onChange` gets `{ action, nodeIds }` after core has saved a change, such as `{ action: 'upload', nodeIds: ['0198…'] }`. Use it to load your own data about files again, or to keep the id of a new file. It only tells what this user does here, so it does not replace checks in your backend. Stars are not told.

`sharePageUrl` is where links lead. What to show comes after a `#`, which browsers do not send to servers, so the address cannot have a `#` of its own. Without it, users can only turn links off.

The page of `sharePageUrl` needs no account. It shows a second component:

```tsx
import { FilegroveShared } from '@filegrove/react';
import '@filegrove/react/styles.css';

export function SharedPage() {
  return <FilegroveShared apiUrl="https://files.example.com" />;
}
```

It reads `#node=<id>` or `#share=<token>` from the address, and asks for the password when the link has one. It also takes `locale`, `messages`, `theme` and `onError`. Give it `onOpenFolder` when some visitors are signed in to your app: the page then has a button that calls it with the id of the open folder. The button is only there for `#node` links to folders. Start `Filegrove` there with the location `{ section: 'sharedWithMe', folderId }`, and keep changing it in `onLocationChange`. People can edit there if the link allows it. Keep scripts of others, such as analytics, away from this page: they could read the link from its address.

### Without React

`mount` is one script with React inside, for Vue, Angular, or a page without a build. Copy `filegrove-mount.js` and `filegrove.css` from the `dist` folder of the package to your site, or import `@filegrove/react/mount` and `@filegrove/react/styles.css` if you have a build.

```html
<link rel="stylesheet" href="/filegrove/filegrove.css" />
<div id="files" style="height: 40rem"></div>

<script type="module">
  import { mountFilegrove } from '/filegrove/filegrove-mount.js';

  const drive = mountFilegrove(document.querySelector('#files'), {
    apiUrl: 'https://files.example.com',
    getToken: async () => {
      const response = await fetch('/api/filegrove-token', { method: 'POST' });
      const { token } = await response.json();
      return token;
    },
  });
</script>
```

The options are the settings above. `drive.update(options)` replaces all of them, and `drive.unmount()` takes the drive away. For another user, unmount it and mount it again. `mountFilegroveShared` does the same for the page of `sharePageUrl`.

### Good to know

Uploads go on while the user opens other folders, but they end when the component leaves the page. If your app has other pages, keep it mounted when that matters.

Core must allow the address of your app in `ALLOWED_ORIGINS`. Files go straight from the browser to the storage of core, so that must allow your address too.

If your app has a Content Security Policy, allow the address of the storage in `connect-src`, `frame-src`, `img-src` and `media-src`, and the address of core in `connect-src`. Positions and sizes are set from the script, so it also needs `style-src-attr 'unsafe-inline'`. With a nonce for styles, repeat it in `<meta property="csp-nonce" nonce="…">`.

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

1. In `../core`, run `docker compose up -d --build --wait api`.
2. Here, run `npm install` and `npm run dev`, and open http://localhost:5173. Add `?user=sara&locale=ar` to start as someone else or in Arabic. `/shared.html` is the page for links.

| Command                | Does                                                           |
| ---------------------- | -------------------------------------------------------------- |
| `npm run check`        | Format, lint, types and build                                  |
| `npm test`             | Tests with a mocked core                                       |
| `npm run test:e2e`     | Browser tests with the playground and the running core         |
| `npm run test:package` | The packed package inside another app                          |
| `npm run api:types`    | Generates the API types again from `../openapi/filegrove.json` |

If core runs elsewhere, set `VITE_FILEGROVE_API_URL` and `FILEGROVE_API_KEY`.

The rules for the code are in [AGENTS.md](AGENTS.md) and [../AGENTS.md](../AGENTS.md).

## License

MIT
