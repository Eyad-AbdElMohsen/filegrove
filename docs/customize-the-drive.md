# Fit the drive into your app

`<Filegrove key={userId} />` is enough to start. Everything on this page is optional. It fills its parent, so give that a height.

## Make it look like your app

Set any of these on an element around it:

```css
.files-page {
  --fg-accent: #7a3cff;
  --fg-radius: 4px;
  --fg-font: 'Inter', sans-serif;
}
```

Often `--fg-accent` is enough: buttons, folders and the selection follow it, and the text on it turns black or white, whichever is easier to read. A deep colour can look dull in dark mode, so you can give one for each: `--fg-accent: light-dark(#0f766e, #5eead4)`.

The whole list: `--fg-background`, `--fg-surface`, `--fg-sidebar`, `--fg-text`, `--fg-text-muted`, `--fg-border`, `--fg-accent`, `--fg-on-accent`, `--fg-hover`, `--fg-selected`, `--fg-danger`, `--fg-radius`, `--fg-font`.

`--fg-sidebar` is the background around the page of files, where the sidebar is, and of the header of the page for links. The text on it turns light or dark by itself, so give it a real colour and not `transparent`. Firefox before version 128 ignores it, and keeps our colors there. `--fg-radius` is `6px` by default. The drive is set in IBM Plex Sans if your page has loaded it, and in the font of the system if not.

The drive follows the light or dark mode of the computer. To choose one, set `theme`. The user can switch in the drive too: keep their choice with `onThemeChange`, and give it back as `theme`.

## Change the language or the words

The drive is in English. It also has Arabic, from right to left:

```tsx
<Filegrove key={userId} locale="ar" />
```

To change single texts, in either language, use `messages`. Your editor completes their names:

```tsx
<Filegrove key={userId} messages={{ anyoneWithLink: 'Public link' }} />
```

## Remember the open folder

Put the place in the address of your page. Then people can reload, go back, and send each other the address. With React Router:

```tsx
import { Filegrove, parseLocation, setLocation } from '@filegrove/react';
import { useSearchParams } from 'react-router';

const [parameters, setParameters] = useSearchParams();

<Filegrove
  key={userId}
  location={parseLocation(parameters)}
  onLocationChange={(location) => {
    setParameters(setLocation(parameters, location));
  }}
/>;
```

Both work with `URLSearchParams`, so every router can use them. `setLocation` returns a copy and keeps the parameters of your app. A location has a `section`, and sometimes a `folderId` and a `search`. Without `location`, the drive always starts in "My files".

## Connect it to your backend

### Your frontend and backend have different addresses

While you develop, let Vite forward the calls, as in [step 4](get-started.md#4-add-one-component-to-your-frontend). If they stay apart in production too, name the whole address:

```tsx
<Filegrove
  key={userId}
  endpoint="https://api.example.com/api/filegrove"
  credentials="include" // Sends the cookies of your app.
/>
```

Your backend then has to allow your frontend in its CORS settings, with credentials and the headers `X-Filegrove` and `Content-Type`.

### Your app signs in with a token instead of cookies

```tsx
<Filegrove
  key={userId}
  headers={() => ({ Authorization: `Bearer ${getAccessToken()}` })}
/>
```

With a backend at another address, its CORS settings have to allow the header `Authorization` too.

## Without React

`mount` is one script with React inside, for Vue, Angular, or a page without a build. Copy `filegrove-mount.js`, `filegrove-mount-licenses.md` and `filegrove.css` from the `dist` folder of the package to your site, or import `@filegrove/react/mount` and `@filegrove/react/styles.css` if you have a build.

In an app with React 18 or older, npm refuses the package because it asks for React 19. `mount` does not need yours, so add `--legacy-peer-deps` to `npm install`.

```html
<link rel="stylesheet" href="/filegrove/filegrove.css" />
<div id="files" style="height: 40rem"></div>

<script type="module">
  import { mountFilegrove } from '/filegrove/filegrove-mount.js';

  const drive = mountFilegrove(document.querySelector('#files'));
</script>
```

The second argument takes the settings below. `drive.update(settings)` replaces all of them, and `drive.unmount()` removes the drive. **Always call `unmount()` when the user signs out**, and mount it again for the next one. `mountFilegroveShared` does the same for [your own page for links](sharing-and-links.md#show-links-on-your-own-page).

## All settings

| Setting            | Meaning                                                                                                            |
| ------------------ | ------------------------------------------------------------------------------------------------------------------ |
| `endpoint`         | Address of the route in your backend. `/api/filegrove` by default                                                  |
| `headers`          | A function that returns headers for that route. It can be async                                                    |
| `credentials`      | Set to `include` to send cookies to another address                                                                |
| `locale`           | `en` (default) or `ar`                                                                                             |
| `messages`         | Your own words for single texts                                                                                    |
| `theme`            | `system` (default), `light` or `dark`                                                                              |
| `onThemeChange`    | Called when the user switches between light and dark                                                               |
| `location`         | The place to show, if your app [keeps it in its address](#remember-the-open-folder)                                |
| `onLocationChange` | Gets the new place when the user opens a section, folder or search                                                 |
| `onChange`         | Gets `{ action, nodeIds }` after a change is saved, such as `{ action: 'upload', nodeIds: ['0198…'] }`             |
| `onError`          | Gets the code and HTTP status of failed requests, for your own logs                                                |
| `sharePageUrl`     | [Your own page for links](sharing-and-links.md#show-links-on-your-own-page), instead of the one that Filegrove has |

`onChange` only tells what this user does here, so it does not replace checks in your backend. Starring a file does not call it.

## Good to know

**Uploads end when the component leaves the page.** They go on while the user opens other folders, but not on another page of your app. If that matters, keep the component mounted.

**The browser remembers small choices.** The list or the grid, the order of each section and whether the folders in the sidebar are open stay in `localStorage`, under names that start with `filegrove:`. Names of files, tokens and links are never kept there.

**If your app has a Content Security Policy, add to it.** Here Filegrove is at `files.example.com`, and the storage at `storage.example.com`:

```text
connect-src 'self' https://files.example.com https://storage.example.com;
frame-src https://storage.example.com;
img-src 'self' https://storage.example.com;
media-src https://storage.example.com;
style-src-attr 'unsafe-inline';
```

The last line is there because the component sets positions and sizes from its script. If your policy has a nonce for styles, repeat it in `<meta property="csp-nonce" nonce="…">`.

---

Next: [Build your own screens](your-own-screens.md).
