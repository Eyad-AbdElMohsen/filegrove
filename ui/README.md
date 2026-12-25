# Filegrove for React

The file drive of [Filegrove](../README.md) as one component. Your users get folders, uploads, sharing, links, search and trash inside your app, in English or Arabic.

## Use it

Your app needs React 19, and [one route in your backend](../sdk/README.md#add-a-files-page). Then add the component:

```bash
npm install @filegrove/react @filegrove/sdk
```

The packages are not published yet, so for now make them yourself, with Node.js 24. Run `npm ci`, `npm run build` and `npm pack` in `sdk`, and then here. Install both `.tgz` files in your frontend, and only that of the SDK in your backend.

```tsx
import { Filegrove } from '@filegrove/react';
import '@filegrove/react/styles.css';

export function FilesPage() {
  return (
    <div style={{ height: '100vh' }}>
      <Filegrove />
    </div>
  );
}
```

That is all. The component asks your route who is signed in, and Filegrove creates the user on their first visit. The drive fills its parent, so give that a height.

If people can sign out or switch accounts without a reload, show it only while someone is signed in, and add `key={user.id}`. The component asks who is signed in when it appears and when people come back to the page, but it cannot see a switch while the page stays open. Without the key, the next person would see and change the files of the last one, for up to 15 minutes.

### If the frontend and the backend have different addresses

The component calls `/api/filegrove` at the address of your page. With Vite, forward that to your backend while you develop:

```ts
// vite.config.ts, with the port of your backend
export default defineConfig({
  server: { proxy: { '/api': 'http://localhost:4000' } },
});
```

If they stay apart in production too, name the whole address:

```tsx
<Filegrove
  endpoint="https://api.example.com/api/filegrove"
  credentials="include" // Sends the cookies of your app.
/>
```

Your backend then has to allow your frontend in its CORS settings, with credentials and the headers `X-Filegrove` and `Content-Type`.

### If your app signs in with a token instead of cookies

```tsx
<Filegrove headers={() => ({ Authorization: `Bearer ${getAccessToken()}` })} />
```

With a backend at another address, its CORS settings have to allow the header `Authorization` too.

### If something does not work

| You see                                       | Do this                                                                                   |
| --------------------------------------------- | ----------------------------------------------------------------------------------------- |
| "This app is not connected to Filegrove yet." | Nothing answers at the address of the route. Add the route, or the proxy above            |
| "You could not be signed in."                 | Your backend is not running, or cannot reach Filegrove. Its log says why                  |
| "You are signed out."                         | `getUser` in your backend found nobody. Check that the request has your cookie or token   |
| "No connection", but your route answers       | Add the address of your frontend to `ALLOWED_ORIGINS` of Filegrove                        |
| Everything works except uploads and previews  | Allow the address of your frontend in the [CORS rules of your storage](../core/README.md) |
| Nobody can be found in the share dialog       | Add [`searchUsers`](../sdk/README.md#let-people-share-with-each-other) to your route      |

## Settings

None of them is needed.

| Setting            | Meaning                                                                                                |
| ------------------ | ------------------------------------------------------------------------------------------------------ |
| `endpoint`         | Address of the route in your backend. `/api/filegrove` by default                                      |
| `headers`          | A function that returns headers for that route. It can be async                                        |
| `credentials`      | Set to `include` to send cookies to another address                                                    |
| `locale`           | `en` (default) or `ar`                                                                                 |
| `messages`         | Your own words for single texts                                                                        |
| `theme`            | `system` (default), `light` or `dark`                                                                  |
| `location`         | The place to show, if your app [keeps it in its address](#keep-the-open-folder-in-the-address)         |
| `onLocationChange` | Gets the new place when the user opens a section, folder or search                                     |
| `onChange`         | Gets `{ action, nodeIds }` after a change is saved, such as `{ action: 'upload', nodeIds: ['0198…'] }` |
| `onError`          | Gets the code and HTTP status of failed requests, for your own logs                                    |
| `sharePageUrl`     | [Your own page for links](#show-links-on-your-own-page), instead of the one that Filegrove has         |

`onChange` only tells what this user does here, so it does not replace checks in your backend. Stars are not told.

### Keep the open folder in the address

Then people can reload, go back, and send each other the address. With React Router:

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

Both work with `URLSearchParams`, so every router can use them. `setLocation` returns a copy and keeps the parameters of your app. A location has a `section`, and sometimes a `folderId` and a `search`. Without `location`, the drive always starts in "My files".

## Use the files in your own components

Put `FilegroveProvider` around the part of your app for signed-in users. Then `useDrive` gives you the client of the signed-in user anywhere inside, with [everything the SDK can do](../sdk/README.md). Files and folders that it adds, changes or deletes also show in an open `<Filegrove />`.

```tsx
import { FilegroveProvider, useDrive } from '@filegrove/react';

/** `user` is who is signed in to your app. */
export function SignedInApp({ user }) {
  return (
    <FilegroveProvider key={user.id}>
      <InvoicePage />
    </FilegroveProvider>
  );
}

function AttachButton({ onAttach }) {
  const drive = useDrive();

  return (
    <input
      type="file"
      onChange={async ({ target }) => {
        const file = await drive.files.upload(target.files[0]);
        onAttach(file.id);
      }}
    />
  );
}
```

The provider takes `endpoint`, `headers` and `credentials`, and each `<Filegrove />` inside uses its connection.

Keep the `key`, and take the provider off the page when the user signs out. `useDrive` alone does not notice that someone else signed in until its token ends, so the next person would act as the last one.

Failures are a `FilegroveError`. Its `message` is for your logs. Show people a text of your own for its `code`, as in [the README of the SDK](../sdk/README.md#errors).

## Show links on your own page

Links open a page that Filegrove itself has, so you need nothing here. To show them in your app instead, add a page that needs no account, and give its address to `<Filegrove sharePageUrl="https://app.example.com/shared" />`:

```tsx
import { FilegroveShared } from '@filegrove/react';
import '@filegrove/react/styles.css';

export function SharedPage() {
  return <FilegroveShared apiUrl="https://files.example.com" />;
}
```

`apiUrl` is the address of Filegrove as browsers see it, the same as `FILEGROVE_PUBLIC_URL` in your backend. The page reads what to show from the part of its address after `#`, which browsers do not send to servers. So `sharePageUrl` cannot have a `#` of its own.

It also takes `locale`, `messages`, `theme` and `onError`. With your own page, "Anyone with the link" can also be an editor of a folder. Give the page `onOpenFolder`, and such links have a button for people with an account. It calls the function with the id of the open folder, so you can show `Filegrove` there with the location `{ section: 'sharedWithMe', folderId }`.

Keep scripts of others, such as analytics, away from this page: they could read the link from its address.

## Without React

`mount` is one script with React inside, for Vue, Angular, or a page without a build. Copy `filegrove-mount.js` and `filegrove.css` from the `dist` folder of the package to your site, or import `@filegrove/react/mount` and `@filegrove/react/styles.css` if you have a build.

```html
<link rel="stylesheet" href="/filegrove/filegrove.css" />
<div id="files" style="height: 40rem"></div>

<script type="module">
  import { mountFilegrove } from '/filegrove/filegrove-mount.js';

  const drive = mountFilegrove(document.querySelector('#files'));
</script>
```

The second argument takes the settings above. `drive.update(settings)` replaces all of them, and `drive.unmount()` takes the drive away. Always call `unmount()` when the user signs out, and mount it again for the next one. `mountFilegroveShared` does the same for your own page for links.

## Good to know

Uploads go on while the user opens other folders, but they end when the component leaves the page. If your app has other pages, keep it mounted when that matters.

If your app has a Content Security Policy, allow the address of the storage in `connect-src`, `frame-src`, `img-src` and `media-src`, and the address of Filegrove in `connect-src`. Positions and sizes are set from the script, so it also needs `style-src-attr 'unsafe-inline'`. With a nonce for styles, repeat it in `<meta property="csp-nonce" nonce="…">`.

## Change the look

Set any of these on an element around it:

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
