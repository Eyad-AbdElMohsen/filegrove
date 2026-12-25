# Filegrove with other frameworks

Follow the four steps in [Get started](get-started.md). Only step 3, the route in your backend, looks different, and this page has it. For Next.js, all four steps are here.

## NestJS

This is for NestJS with Express. Use a controller, so your guards run first:

```ts
import { All, Controller, Next, Req, Res, UseGuards } from '@nestjs/common';
import { FilegroveClient } from '@filegrove/sdk/server';
import type { NextFunction, Request, Response } from 'express';

// Your guard has put the user on the request.
type SignedInRequest = Request & { user: { id: number; name: string } };

const filegrove = new FilegroveClient();

const handler = filegrove.nodeHandler({
  getUser: ({ user }: SignedInRequest) => user,
});

@Controller('api/filegrove')
@UseGuards(SessionGuard)
export class FilegroveController {
  @All(['', 'users'])
  handle(
    @Req() request: SignedInRequest,
    @Res() response: Response,
    @Next() next: NextFunction,
  ): void {
    handler(request, response, next);
  }
}
```

The address must be `/api/filegrove`. If your app has `app.setGlobalPrefix('api')`, write `@Controller('filegrove')`. When nobody is signed in, the guard must throw `UnauthorizedException`. If it returns `false`, Nest answers 403, and the drive does not say that the user is signed out.

If your variables come from `ConfigModule`, create the client in a provider with `new FilegroveClient({ url, apiKey })`, because they are not there yet when this file loads.

## Next.js

All four steps, for the App Router.

**1. Run Filegrove** on another port, because Next.js uses 3000 too. You need Docker. Create the file `core/.env` in this repository:

```bash
API_PORT=3010
ALLOWED_ORIGINS=http://localhost:3000
```

If something else uses 5432 or 8333, also add `DATABASE_PORT=5433` or `STORAGE_PORT=8334`. Then run this in the folder `core`:

```bash
docker compose up --build --wait api
```

**2. Install the packages.** They are not published yet, so make them yourself with Node.js 24. Run these in the folder `sdk`, and then again in the folder `ui`:

```bash
npm ci
npm run build
npm pack --silent
```

Install both in your app, with the path from there to this repository:

```bash
npm install ../filegrove/sdk/filegrove-sdk-0.0.0.tgz ../filegrove/ui/filegrove-react-0.0.0.tgz
```

And add these to `.env.local`. This key is only for your computer. It must never reach a browser, so never call it `NEXT_PUBLIC_…`.

```bash
FILEGROVE_URL=http://localhost:3010
FILEGROVE_API_KEY=local-only-api-key-never-use-in-production
```

**3. Add one route.** `findSignedInUser` and `findColleagues` stand for your own code. If your app has a folder `src`, put `lib` and `app` of this page inside it.

```ts
// lib/filegrove.ts, for every route that needs it
import { FilegroveClient } from '@filegrove/sdk/server';

export const filegrove = new FilegroveClient();
```

```ts
// app/api/filegrove/[[...path]]/route.ts
import { filegrove } from '@/lib/filegrove';

const handler = filegrove.handler({
  // From your own session: { id, name }, or null when nobody is signed in.
  getUser: () => findSignedInUser(),
  // Lets people find each other by name to share. Leave it out if you like.
  searchUsers: (query, user) => findColleagues(user, query),
});

export { handler as GET, handler as POST };
```

**4. Add one component** and a page for it:

```tsx
// app/files/drive.tsx
'use client';

import { Filegrove } from '@filegrove/react';
import '@filegrove/react/styles.css';

export function Drive({ userId }: { userId: string | number }) {
  return (
    <div style={{ height: '100vh' }}>
      <Filegrove key={userId} />
    </div>
  );
}
```

```tsx
// app/files/page.tsx
import { redirect } from 'next/navigation';
import { Drive } from './drive';

export default async function FilesPage() {
  const user = await findSignedInUser();

  if (!user) {
    redirect('/sign-in');
  }

  return <Drive userId={user.id} />;
}
```

Keep the `key`. When someone else signs in without a reload, it starts a new drive for them.

**Check it.** Sign in, open `/files`, upload a file, reload, and download it. Then see [how to let people find each other](sharing-and-links.md#let-people-find-each-other) and [how to work with files from your backend](backend-files.md).

## Hono, SvelteKit, Remix, Bun

`filegrove.handler` takes a web `Request` and returns a `Response`. Send every `GET` and `POST` under `/api/filegrove` to it:

```ts
// Hono
import { FilegroveClient } from '@filegrove/sdk/server';

const filegrove = new FilegroveClient();

const handler = filegrove.handler({
  getUser: (request) => findSignedInUser(request),
});

app.on(['GET', 'POST'], ['/api/filegrove', '/api/filegrove/*'], (context) =>
  handler(context.req.raw),
);
```

## Another language

Write [the route](connect-route.md) yourself. That page has a complete example, and says what else is different.

## A frontend without React

Use [`mountFilegrove`](customize-the-drive.md#without-react) in any page, and call `unmount()` when the user signs out.
