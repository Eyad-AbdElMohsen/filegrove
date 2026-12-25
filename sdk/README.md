# Filegrove SDK

Connects your app to [Filegrove](../README.md). It is written in TypeScript, has no dependencies, and runs on Node.js 22 or newer and in browsers.

In your backend, it works with the files of your users:

```ts
import { FilegroveClient } from '@filegrove/sdk/server';

const filegrove = new FilegroveClient();

const drive = filegrove.asUser(user);
const folder = await drive.folders.create({ name: 'Invoices' });
```

There are two imports:

| Import                  | Runs on          | Gives you                                                                   |
| ----------------------- | ---------------- | --------------------------------------------------------------------------- |
| `@filegrove/sdk/server` | Your backend     | `FilegroveClient`: the route for your frontend, your users, and their files |
| `@filegrove/sdk`        | Browser, backend | `DriveClient`: the files of one user                                        |

If you want a complete files page, you need the first one and [`@filegrove/react`](../ui/README.md). Nothing else. **[Get started](../docs/get-started.md)** shows how, in four steps.

## What you can do with it

| You want to                                      | Read                                                              |
| ------------------------------------------------ | ----------------------------------------------------------------- |
| Make folders, upload and share from your backend | [Work with files from your backend](../docs/backend-files.md)     |
| Decide who finds whom, and make links            | [Sharing and links](../docs/sharing-and-links.md)                 |
| Set limits, block people, or let them leave      | [Users](../docs/users.md)                                         |
| Upload and download in your own design           | [Build your own screens](../docs/your-own-screens.md)             |
| Handle errors                                    | [When something goes wrong](../docs/when-something-goes-wrong.md) |
| Put it on a server                               | [Go to production](../docs/go-to-production.md)                   |

Read [AGENTS.md](AGENTS.md) and [../AGENTS.md](../AGENTS.md) before changing code.

## License

[MIT](LICENSE)
