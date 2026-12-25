# Filegrove with other frameworks

Follow the four steps in [the README of the SDK](../sdk/README.md#add-a-files-page). Only step 3, the route in your backend, looks different.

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

## Next.js, Hono, SvelteKit, Remix, Bun

`handler` takes a web `Request` and returns a `Response`:

```ts
// Next.js: app/api/filegrove/[[...path]]/route.ts
const handler = filegrove.handler({ getUser });

export { handler as GET, handler as POST };
```

In Next.js, the file with `<Filegrove />` starts with `'use client'`. It also runs on port 3000, so give Filegrove another one:

```bash
# core/.env, before step 1
API_PORT=3010
ALLOWED_ORIGINS=http://localhost:3000

# .env.local of your app
FILEGROVE_URL=http://localhost:3010
```

## Another language

Write [the route](./connect-route.md) yourself. That page has a complete example.

## A frontend without React

Use [`mountFilegrove`](../ui/README.md) in any page.
