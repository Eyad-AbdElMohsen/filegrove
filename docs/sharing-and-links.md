# Sharing and links

There are two ways to let someone in. **Share with a person** who has an account in your app, or **make a link** for someone who has none, such as a client. Both are in the drive already, in the menu of every file and folder.

![Sharing the folder Invoices: Ali can edit, and Sara can view](images/share.png)

## Let people find each other

Without anything from you, people can share with links. To let them type a name and find a colleague, add `searchUsers` to [your route](get-started.md#3-add-one-route-to-your-backend).

You decide who matches the text, and whom this user may find at all. `user` is what `getUser` returned. Return up to 100 people as `{ id, name, details }`. `details` is optional and tells two people called Sara apart, such as an email address:

```ts
searchUsers: async (query, user) => {
  const people = await findColleagues(user, query);

  return people.map(({ id, name, email }) => ({ id, name, details: email }));
},
```

> **`searchUsers` is not a permission.** It decides whom people can find. Someone who already knows the id of another user can still share with them. If groups of people must stay fully apart, run one Filegrove for each group.

## Links for people without an account

People make links in the drive. Visitors open them on a page that Filegrove has ready, at `/shared`, so there is nothing for you to build. There are two kinds:

|                    | "Anyone with the link"        | "Links with their own rules"                        |
| ------------------ | ----------------------------- | --------------------------------------------------- |
| Good for           | Colleagues and quick sharing  | Clients and the outside world                       |
| Visitors can       | View, or edit with an account | View only                                           |
| Password, end date | No                            | Yes, both optional                                  |
| Turn off downloads | No                            | Yes. Then visitors get only what a browser can show |

Turning off downloads takes away the button. It cannot stop someone from saving what they already see on their screen.

Both kinds stop working when the person who made them is blocked, or is no longer an editor of the item.

## Make a link from your code

```ts
const { token } = await drive.links.create(folder.id, { allowDownload: true });
const address = `https://files.example.com/shared#share=${token}`;
```

The address starts with that of Filegrove for browsers. On your computer, that is `http://localhost:3000`. The token comes after `#`, a part that browsers never send to servers, so it does not end up in server logs.

## Show links on your own page

Would you like visitors to see your app around the files? Add a page that needs no account, and give its address to `<Filegrove sharePageUrl="https://app.example.com/shared" />`:

```tsx
import { FilegroveShared } from '@filegrove/react';
import '@filegrove/react/styles.css';

export function SharedPage() {
  return <FilegroveShared apiUrl="https://files.example.com" />;
}
```

`apiUrl` is the address of Filegrove as browsers see it, the same as `FILEGROVE_PUBLIC_URL` in your backend. The page reads what to show from the part of its address after `#`, so `sharePageUrl` cannot have a `#` of its own.

Good to know:

- It also takes `locale`, `messages`, `theme` and `onError`, as [the drive does](customize-the-drive.md#all-settings).
- "Anyone with the link" can also be an editor of a folder. Give the page `onOpenFolder`, and such links have a button for people with an account. It calls the function with the id of the open folder, so you can show `Filegrove` there with the location `{ section: 'sharedWithMe', folderId }`.
- Keep scripts of others, such as analytics, away from this page. They could read the link from its address.
- To design the whole page yourself, use `VisitorClient` from `@filegrove/sdk`.

---

Next: [Users](users.md).
