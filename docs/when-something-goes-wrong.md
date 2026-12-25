# When something goes wrong

## While you set it up

Find what you see on the screen:

| You see                                       | Do this                                                                                                                                        |
| --------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------- |
| "This app is not connected to Filegrove yet." | Something answers, but it is not the route. Add the route, or the proxy of Vite                                                                |
| "You could not be signed in."                 | Your backend is not running, or cannot reach Filegrove. Its log says why                                                                       |
| "You are signed out."                         | `getUser` in your backend found nobody. Check that the request has your cookie or token                                                        |
| "No connection", but your route answers       | Add the address of your frontend to `ALLOWED_ORIGINS` of Filegrove                                                                             |
| Uploads fail, and the rest works              | Allow the address of your frontend in the [CORS rules of your storage](go-to-production.md#your-storage)                                       |
| Uploads and previews both fail                | The browser cannot reach your storage. Check `STORAGE_PUBLIC_ENDPOINT`, or your [Content Security Policy](customize-the-drive.md#good-to-know) |
| Nobody can be found in the share dialog       | Add [`searchUsers`](sharing-and-links.md#let-people-find-each-other) to your route                                                             |

The route and the proxy are in [steps 3 and 4](get-started.md#3-add-one-route-to-your-backend).

## In your code

The drive on the screen explains failures to people by itself. In [your own screens](your-own-screens.md) and your backend, that is your part.

Every failure is a `FilegroveError`. Act on its `code`, which your editor completes:

```ts
import { FilegroveError } from '@filegrove/sdk';

try {
  await drive.files.upload(file);
} catch (error) {
  if (error instanceof FilegroveError && error.code === 'QUOTA_EXCEEDED') {
    showMessage('You have no space left.');
  } else {
    throw error;
  }
}
```

It also has a `message`, such as `QUOTA_EXCEEDED: …`. That one is for your logs. Never show it to people: write a text of your own for each `code` that they can meet.

Two things you do not have to write: requests that are safe to repeat are tried up to three times, and `find` returns `null` where `get` throws.

## In your backend

Turn the error into an answer of your own, in one place. `code` and `status` come from Filegrove, and `status` is `null` when it did not answer:

```ts
import { FilegroveError } from '@filegrove/sdk/server';
import type { ErrorRequestHandler } from 'express';

const answerFilegroveError: ErrorRequestHandler = (
  error,
  request,
  response,
  next,
) => {
  if (error instanceof FilegroveError) {
    const status =
      error.status === null || error.status === 401 ? 502 : error.status;
    response.status(status).json({ code: error.code });
  } else {
    next(error);
  }
};

// After your routes.
app.use(answerFilegroveError);
```

---

Next: [Go to production](go-to-production.md).
