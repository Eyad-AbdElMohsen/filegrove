# How it works

You can use Filegrove without this page. It explains the four parts, and why they are apart.

## What happens when someone opens the drive

Mona opens the files page of your app. This is what happens:

```mermaid
sequenceDiagram
  participant B as Mona's browser
  participant A as Your backend
  participant F as Filegrove
  participant S as Your storage
  B->>A: Who am I?
  A->>F: This is user 42, Mona (with the API key)
  F-->>A: A token for 15 minutes
  A-->>B: The token
  B->>F: Show my folders (with the token)
  F-->>B: Invoices, Photos, Contracts
  B->>F: I want to upload video.mp4
  F-->>B: Here are signed addresses for it
  B->>S: The contents of the file
```

- **Your backend** knows who Mona is. It says so to Filegrove, and gets a token for her.
- **Filegrove** knows the folders, the names and who may see what. It keeps them in a PostgreSQL database.
- **Your storage** keeps the contents of the files. It is Amazon S3, or any server with the same API.

The SDK and the component do all of this for you. You write only the answer to "who am I?".

## Why files do not pass through your backend

If they did, a large video would travel twice, and keep your server busy all the way. Instead, Filegrove signs an address that works for one file and one hour, and the browser sends the bytes straight to storage. Large files go in parts, so a bad connection costs one part and not the whole upload.

## Why your app keeps the accounts

Your users have an account already. A second one would be one more password for them, and one more list for you to keep in step. So a user in Filegrove is only your `id` and a name.

This makes the `id` important. It must never change, and never go to someone else later, because the files belong to it.

For the same reason, Filegrove sends no emails and no notifications. Your app does that, if you want it.

## Files have ids

In your code you will meet the word **node**. A node is a file or a folder. Each one has an `id` that never changes, also when someone renames it, moves it or replaces its content. Keep this `id` in your database, and never the name.

Storage does not know names or folders at all. The tree is only in the database, so even a folder full of videos moves without copying a byte. This also means that you need a backup of both.

---

Next: [Work with files from your backend](backend-files.md).
