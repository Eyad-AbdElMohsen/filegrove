# Filegrove SDK

The TypeScript client of [Filegrove](https://github.com/Eyad-AbdElMohsen/filegrove#readme), an open source, self-hosted file manager for your app, like Google Drive. Use it to add folders, file uploads, sharing and links to an app with Express, Next.js, NestJS or any other Node.js backend.

```bash
npm install @filegrove/sdk
```

It needs [the server of Filegrove](https://github.com/Eyad-AbdElMohsen/filegrove/blob/main/docs/get-started.md#1-run-filegrove), which runs in Docker. It has no dependencies, and runs on Node.js 22 or newer and in browsers.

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

If you want a complete files page, you need the first one and [`@filegrove/react`](https://github.com/Eyad-AbdElMohsen/filegrove/blob/main/ui/README.md). Nothing else. **[Get started](https://github.com/Eyad-AbdElMohsen/filegrove/blob/main/docs/get-started.md)** shows how, in four steps.

**Do you work with an AI assistant?** Tell it to read `node_modules/@filegrove/sdk/filegrove-for-ai.md`. It has all the steps, the rules and the API.

## What you can do with it

| You want to                                      | Read                                                                                                                   |
| ------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------- |
| Make folders, upload and share from your backend | [Work with files from your backend](https://github.com/Eyad-AbdElMohsen/filegrove/blob/main/docs/backend-files.md)     |
| Decide who finds whom, and make links            | [Sharing and links](https://github.com/Eyad-AbdElMohsen/filegrove/blob/main/docs/sharing-and-links.md)                 |
| Set limits, block people, or let them leave      | [Users](https://github.com/Eyad-AbdElMohsen/filegrove/blob/main/docs/users.md)                                         |
| Upload and download in your own design           | [Build your own screens](https://github.com/Eyad-AbdElMohsen/filegrove/blob/main/docs/your-own-screens.md)             |
| Handle errors                                    | [When something goes wrong](https://github.com/Eyad-AbdElMohsen/filegrove/blob/main/docs/when-something-goes-wrong.md) |
| Put it on a server                               | [Go to production](https://github.com/Eyad-AbdElMohsen/filegrove/blob/main/docs/go-to-production.md)                   |

Read [AGENTS.md](https://github.com/Eyad-AbdElMohsen/filegrove/blob/main/sdk/AGENTS.md) and [../AGENTS.md](https://github.com/Eyad-AbdElMohsen/filegrove/blob/main/AGENTS.md) before changing code.

## License

[MIT](https://github.com/Eyad-AbdElMohsen/filegrove/blob/main/sdk/LICENSE)
