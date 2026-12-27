# Users

Filegrove creates a user when they first open the drive, so most apps never need this page on their first day. You need it when you want to set limits, block someone, or remove someone who leaves.

All of this runs in your backend, with the `filegrove` client from [step 3](get-started.md#3-add-one-route-to-your-backend).

## The id is yours

`id` is always the id that the user has in **your** app. It must never change, and never go to someone else later, because the files belong to it. Pass a number or a string. A missing or empty id fails with a clear error.

What comes back from Filegrove is always a string, such as `'42'` for `42`. Remember this when you compare the two.

## Names, storage and lookups

```ts
await filegrove.users.save({ id, name }); // Creates or renames.
await filegrove.users.update(id, { storageLimitBytes: 5_000_000_000 });

const { storage } = await filegrove.users.get(id);
const people = await filegrove.users.getMany(ids); // Leaves out unknown ids.
```

`save` also takes `storageLimitBytes`, and a list of users of any length.

A new user gets 1 GiB, unless you [change the default](go-to-production.md#settings).

## Block someone

```ts
await filegrove.users.suspend(id); // The files stay.
await filegrove.users.activate(id);
```

This works at once, with one exception: download addresses that they already have still work for up to an hour. Links that they made stop working too, until you activate them again.

## Someone leaves

One call blocks them, and then gives everything they own to someone else:

```ts
await filegrove.users.offboard(id, { giveFilesTo: managerId });
```

The links that they made for others stop working, so the new owner has to make new ones.

If it fails halfway, such as when the manager has no space left, the user stays blocked. Call it again after you solved it.

## Who did what?

`filegrove.iterateAuditEvents()` tells you, the newest first: uploads, renames, moves, sharing, trash and new owners. Nobody can change these events. Downloads are not recorded.

Events stay forever until you say otherwise. Run this once from your backend, for example to keep who had access for three years, and the rest for 90 days:

```ts
await filegrove.auditRetention.update({
  contentDays: 90,
  accessDays: 1095,
  deletionDays: 90,
});
```

| Setting        | Events                                                     |
| -------------- | ---------------------------------------------------------- |
| `contentDays`  | Created, uploaded, replaced, renamed and moved             |
| `accessDays`   | Roles, links and owners                                    |
| `deletionDays` | Trashed, restored, removed, returned to the owner, deleted |

What you leave out stays as it is, and `null` means forever. Filegrove deletes older events for good, once a day, for all users. `filegrove.auditRetention.get()` tells what is set.

---

Next: [Fit the drive into your app](customize-the-drive.md).
