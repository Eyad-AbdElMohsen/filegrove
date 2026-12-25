# Build your own screens

Sometimes a whole drive is too much. You want one button on an invoice that attaches a file, or a small list of documents beside a customer. You design it, and Filegrove does the work behind it.

## In React

Put `FilegroveProvider` around the part of your app for signed-in users. Then `useDrive` gives you the files of the signed-in user anywhere inside:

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

`drive` has the same methods as [`asUser` in your backend](backend-files.md). What it adds, changes or deletes also shows in an open `<Filegrove />`.

The provider takes `endpoint`, `headers` and `credentials`, and each `<Filegrove />` inside uses its connection.

> **Keep the `key`, and take the provider off the page when the user signs out.** `useDrive` alone does not notice that someone else signed in until its token ends, so the next person would act as the last one.

## Without React

Create the client yourself. It uses the same route as the component.

```ts
import { DriveClient } from '@filegrove/sdk';

const drive = new DriveClient(); // Or { endpoint: '/other/route' }

const file = await drive.files.upload(input.files[0], {
  parentId: folder.id,
  onProgress: ({ sentBytes, totalBytes }) => {},
  signal,
});

drive.close();
```

> **Always call `close()` when the user signs out.** It stops what still runs and forgets the token, which works for up to 15 minutes. If someone else can sign in without a reload, create a new client for them. A client never changes its user.

## Then check it in your backend

When your page sends the id of a file to your backend, [check it there](backend-files.md#check-an-id-that-comes-from-a-browser) before you keep it.

---

Next: [When something goes wrong](when-something-goes-wrong.md).
