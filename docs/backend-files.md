# Work with files from your backend

The drive on the screen is for people. This page is for your code: make a folder when a customer signs up, put an invoice into it, and show it on a page of your own.

Everything starts with `asUser`. It gives you the files of one user, and Filegrove checks what this user may do, just as in the browser. `filegrove` is the client from [step 3](get-started.md#3-add-one-route-to-your-backend).

```ts
// Your user, with an `id` and a `name`. Filegrove creates them if they are new.
// If you know that they exist, `asUser(user.id)` is enough.
const drive = filegrove.asUser(user);
```

Call it as often as you like. It keeps the token, and there is nothing to close.

## Make a folder and upload a file

```ts
const folder = await drive.folders.create({ name: 'Invoices' });

// `pdf` is a Buffer. For a file on the disk, use `await openAsBlob(path)` of
// `node:fs`, which does not load it into memory.
const file = await drive.files.upload(pdf, {
  name: 'invoice.pdf',
  // Without it, browsers cannot preview the file.
  mimeType: 'application/pdf',
  parentId: folder.id,
});
```

Keep `folder.id` and `file.id` in your database. They never change, also when people rename or move things. Names are not safe to rely on: if one is taken, the new item gets another, such as `Invoices (1)`. So create a folder once, and keep its id.

> Bytes go straight to your storage, so your backend must reach the address of storage that browsers use. Inside Docker, `localhost` is the container itself, so run your backend outside Docker while you develop.

## Give someone the file

```ts
// Downloads the file. Works for one hour, for anyone who has it. To show the
// file in the browser instead, add { disposition: 'inline' }.
const { url } = await drive.files.getUrl(file.id);
```

Ask for a new address each time you need one, and do not store it.

## Share a folder

```ts
// They must be known to Filegrove. This is needed only if they never opened it.
await filegrove.users.save({ id: member.id, name: member.name });
await drive.nodes.share(folder.id, { userId: member.id, role: 'editor' });
await drive.nodes.unshare(folder.id, { userId: member.id });
```

A `viewer` can look and download. An `editor` can also change things.

## Move, rename and delete

Say an invoice is paid, and you want it in the folder "Paid":

```ts
const paid = await drive.folders.create({ name: 'Paid', parentId: folder.id });

await drive.nodes.move(file.id, { to: paid.id });

// Null is the top of the drive.
await drive.nodes.move(file.id, { to: null });
```

The id stays the same, so your database needs no change. The other actions work in the same way:

```ts
await drive.nodes.rename(file.id, 'invoice-paid.pdf');
await drive.nodes.trash(file.id);
await drive.nodes.restore(file.id);
```

`move`, `trash` and `restore` also take a list of ids. What is in trash is deleted for good after 30 days.

## Check an id that comes from a browser

Say a user attaches a file to a project, and the browser sends you its id. It can be the id of any file, so check it before you keep it:

```ts
// Null when the user may not see it, when it is not a file, or when it is not
// inside this folder or a deeper one.
const file = await drive.files.find(fileId, { inside: project.folderId });
```

## Show many files

When you know the ids, ask once. The answer leaves out what the user may not see:

```ts
const files = await drive.nodes.getMany(fileIds);
```

When you want what is inside a folder, there may be thousands of items, so they come in pages of 50. To go through all of them, use `iterate`. It gets the next page by itself when you need it:

```ts
for await (const node of drive.nodes.iterate({ parentId: folder.id })) {
  console.log(node.name);
}
```

To show one page at a time, such as with a "Show more" button, use `list`:

```ts
const { items, nextCursor } = await drive.nodes.list({ parentId: folder.id });

if (nextCursor) {
  // There is more. This gets the next page.
  await drive.nodes.list({ parentId: folder.id, cursor: nextCursor });
}
```

Both also read a section of the drive instead of a folder, such as `{ section: 'sharedWithMe' }`.

---

Next: [Sharing and links](sharing-and-links.md).
