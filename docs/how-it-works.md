# How it works

You can use Filegrove without this page. It explains the four parts, and why they are apart.

## What happens when someone opens the drive

Eyad opens the files page of your app. This is what happens:

```mermaid
sequenceDiagram
  participant B as Eyad's browser
  participant A as Your backend
  participant F as Filegrove
  participant S as Your storage
  B->>A: Who am I?
  A->>F: This is user 42, Eyad (with the API key)
  F-->>A: A token for 15 minutes
  A-->>B: The token
  B->>F: Show my folders (with the token)
  F-->>B: Invoices, Photos, Contracts
  B->>F: I want to upload video.mp4
  F-->>B: Here are signed addresses for it
  B->>S: The contents of the file
```

- **Your backend** knows who Eyad is. It says so to Filegrove, and gets a token for this user.
- **Filegrove** knows the folders, the names and who may see what. It keeps them in a PostgreSQL database.
- **Your storage** keeps the contents of the files. It is Amazon S3, or any server with the same API.

The SDK and the component do all of this for you. You write only the answer to "who am I?".

## What does `nodeHandler` do?

It makes the route `/api/filegrove` in your backend, which the drive in the browser calls. You add it once, when you set up Filegrove, and it answers two questions:

- **Who is signed in?** It calls your `getUser`, asks Filegrove for a token for this user, and sends the token to the browser.
- **Who is called "Sara"?** When someone types a name in the share dialog, it calls your `searchUsers`.

Listing, uploading and sharing do not use this route. The browser asks Filegrove directly.

`nodeHandler` is for Express, NestJS and other servers that use the requests of Node.js. For Next.js, Hono and others with a web `Request`, `handler` does the same. To work with files in your own backend code, you need neither: use [`asUser`](backend-files.md).

## Why does each user have two tokens?

They answer two different questions, to two different servers:

|               | The sign-in of your app                | The token of Filegrove          |
| ------------- | -------------------------------------- | ------------------------------- |
| It proves     | Who the user is in your app            | Whose files the browser may use |
| It goes to    | Your backend                           | Filegrove                       |
| It opens      | Everything the user can do in your app | The files they may use          |
| It lasts      | As long as you decide                  | 15 minutes                      |
| Who renews it | You                                    | The component or the SDK        |

With one token for both, Filegrove would have to understand the sign-in of every app, and the key to your whole app would go to another server. With no token for Filegrove, every request of the drive would have to go through your backend.

There is one limit to know. When a user signs out, the drive forgets its token, but a copy of it would still work until the 15 minutes end. To stop someone at once, [block them](users.md#block-someone).

## Why files do not pass through your backend

If they did, a large video would travel twice, and keep your server busy all the way. Instead, Filegrove signs an address that works for one file and one hour, and the browser sends the bytes straight to storage. Large files go in parts, so a bad connection costs one part and not the whole upload.

## Is there a second user in my database?

No. Filegrove has a database of its own, and adds nothing to yours. Your users keep their account and their password in your app. In Filegrove, a user is your `id`, a name and a storage limit. Filegrove saves them when they first open the drive, and updates the name when it changes.

This makes the `id` important. It must never change, and never go to someone else later, because the files belong to it.

For the same reason, Filegrove sends no emails and no notifications. Your app does that, if you want it.

## Files have ids

In your code you will meet the word **node**. A node is a file or a folder. Each one has an `id` that never changes, also when someone renames it, moves it or replaces its content. Keep this `id` in your database, and never the name.

Storage does not know names or folders at all. The tree is only in the database, so even a folder full of videos moves without copying a byte. This also means that you need a backup of both.

---

Next: [Work with files from your backend](backend-files.md).
