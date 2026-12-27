# The REST API

You need this page only when the SDK cannot help: in a mobile app, or in a backend that does more than sign people in and is not written in JavaScript. **With JavaScript or TypeScript, [the SDK](get-started.md) does all of this for you.** For a page in the browser with another backend language, [the connect route](connect-route.md) is enough.

This page explains how the calls belong together. For every route with its fields, run Filegrove and open http://localhost:3000/docs.

## Sign a user in

1. Your backend asks for a token with the API key, and gives the `token` in the answer to your frontend. This also creates the user, or changes their name. The token lasts 15 minutes:

   ```bash
   curl -X POST http://localhost:3000/v1/users/42/tokens \
     -H 'X-API-Key: local-only-api-key-never-use-in-production' \
     -H 'Content-Type: application/json' \
     -d '{"name": "Eyad"}'
   ```

2. Your frontend calls Filegrove with `Authorization: Bearer <token>`. Add its origin to `ALLOWED_ORIGINS` first.

`42` is the user's id in your app. It must never change, and never go to another person. Take it from your own session, never from what the browser sends. Never send the API key to a browser.

Lists return `items` and a `nextCursor`. Send it back as `cursor`, with the same filters, to get the next page. `limit` is 50 by default and 100 at most.

## Upload a file

1. Start with `POST /v1/uploads`. Leave out `parentId` for the top of the drive:

   ```json
   {
     "fileName": "photo.jpg",
     "sizeBytes": 20971520,
     "mimeType": "image/jpeg",
     "parentId": "the id of a folder",
     "requestId": "a new UUID for each upload"
   }
   ```

   `requestId` is optional. With it, you can send the same request again when no answer arrives: you get the same upload, and it takes no space twice.

2. The answer has the `id` of the upload, `partSizeBytes`, `partCount`, and signed URLs for the first 100 `parts`. Cut the file into parts of that size and send each one with `PUT` to its `url`. The bytes go straight to storage.
3. For the other parts, or when a URL has expired after an hour, call `POST /v1/uploads/:id/parts` with `{ "partNumbers": [101, 102] }`, up to 100 at a time.
4. Call `POST /v1/uploads/:id/complete`. The file appears in its folder. You can repeat the call safely.

If the user gives up, call `DELETE /v1/uploads/:id`. Otherwise the upload holds its space for 7 days. `GET /v1/uploads` lists the uploads a user has not finished. [`demo/public/api.js`](../core/demo/public/api.js) has all of this in code.

To replace the content of a file, call `POST /v1/nodes/:id/content` with the new size and the `contentId` you last saw, then send the parts and complete it in the same way. The item keeps its name, owner and sharing. The owner of the file pays for the space, and needs room for the new content until the old one is gone.

## Download files

- **One file:** `GET /v1/nodes/:id/download` returns a URL that works for one hour without a token. Add `?disposition=inline` to show the file in the browser, with text read as UTF-8. That works for PDF, plain text, audio, video and the common image types. The others answer 400, because types such as HTML and SVG can hold scripts. The browser is told not to keep a copy.
- **Folders, or several items:** `POST /v1/downloads` with `{ "nodeIds": [...] }` starts a zip in the background. Call `GET /v1/downloads/:id` until the status is `ready` or `failed`. When it is ready, open its `url`. A zip holds up to 5,000 items and is deleted after 24 hours.

The zip is a copy, so its URL is refused when the user may no longer have what is inside: 404 when a chosen item is gone, and 409 when a file in it was changed or taken out. Start a new one then.

## Share with a link

There are two kinds. Filegrove has the page for both at `/shared`: `/shared#node=<id>` and `/shared#share=<token>`. Your app can also have its own.

- **Link access** opens an item to anyone who has its id. `PUT /v1/nodes/:id/link-access` with `{ "role": "viewer" }`, `"editor"` or `null`. People without an account read it at `/v1/public/nodes/:id`. Editing needs a user token.
- **Share links** are view only and can have a password, an expiry date and downloads turned off. With downloads off, visitors only get files that a browser can show. They can still save what they see.

To use a share link:

1. Create it with `POST /v1/nodes/:id/share-links` and `{ "allowDownload": true }`.
2. Give people the address `https://files.example.com/shared#share=<token>`. Browsers do not send the part after `#`, so it stays out of server logs.
3. A page of your own sends `{ "token": "..." }` to `POST /v1/public/share-links/open`, with the `password` if there is one, and gets a `visitorToken` for one hour.
4. It reads `/v1/public/share-links/nodes/:id`, and `/children` or `/download` under it, with `Authorization: Bearer <visitorToken>`.

Both kinds work only while the person who made them is active and still an editor of the item. If the API runs behind a proxy, set `TRUSTED_PROXY_COUNT`, so that password attempts are counted for each visitor and not for the proxy. Each API container counts on its own.

## Find files

- `GET /v1/search?name=report` finds any part of a name in the user's files and in everything shared with them. Items they can open only by link are left out.
- `GET /v1/nodes?section=recent` lists the files a user uploaded, changed or opened. `section=starred` lists what they marked with `PUT /v1/nodes/:id/star`.

Every item in a list also says what the user may do with it: their `role`, their `ownRole` without link access, `canMove`, `isStarred`, `isInOwnDrive` and `isInTrash`. `GET /v1/nodes/:id` adds the `ancestors` for breadcrumbs. Use them to decide which actions to show. The API checks every action again.

## Change the owner

- A user offers an item with `POST /v1/ownership-invitations`, and the other user accepts, declines or lets it wait. The offer makes the other user an editor at once, and they stay one if they decline. After they accept, the old owner becomes an editor. The new owner needs enough space. Items inside a folder move with it, but each one keeps its own owner.
- When a user leaves your app, suspend them and call `POST /v1/users/:id/transfer` from your backend with the `toUserId` of the new owner. It moves everything the user owns at once, without an invitation. They keep only what other people share with them. A very large drive can take a while: about 30 seconds for 100,000 items in our test, so give the request a long timeout.

## See who did what

`GET /v1/audit-events` with the header `X-API-Key` lists changes, newest first: uploads, renames, moves, sharing, trash and new owners. Add `?nodeId=` for the events that name one item, also after it is deleted. When a folder is moved or deleted, the event names the folder and not what is inside. Events cannot be changed. Downloads are not recorded.

Events stay forever, unless you send `PATCH /v1/audit-retention` with a number of days, such as `{ "contentDays": 90, "accessDays": 1095 }`. [Users](users.md#who-did-what) explains the groups. `GET` on the same address tells what is set.

---

Back to [the documentation](README.md).
