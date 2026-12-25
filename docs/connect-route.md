# The connect route

The browser asks your backend for a session through one small route. `@filegrove/sdk/server` has it ready. This page is for backends in other languages, which can write it in a few lines.

The default address is `/api/filegrove`. Both parts:

- take the user from your own session, never from the body, query or path;
- refuse a request without the header `X-Filegrove: 1` with 403 and `HEADER_MISSING`. A browser sends this header to another origin only after your CORS rules allow it, so allow only origins that you trust;
- answer with JSON and `Cache-Control: no-store`, never with a redirect to a sign-in page;
- answer errors as `{ "error": { "code": "…" } }`, with 401 and `NOT_SIGNED_IN` when nobody is signed in.

## `POST /api/filegrove`

No body. Ask Filegrove for a token with `POST /v1/users/:userId/tokens`, the header `X-API-Key` and the body `{ "name": "Mona" }`. This also creates the user. Then answer:

```json
{
  "apiUrl": "https://files.example.com",
  "userId": "42",
  "token": "…",
  "canSearchUsers": true
}
```

`apiUrl` is the address of Filegrove as the browser sees it, without `/v1`.

## `GET /api/filegrove/users?query=sara`

Only needed when `canSearchUsers` is true. Find people whom this user may share with, save them with `PUT /v1/users` and the body `{ "users": [{ "id": "7", "name": "Sara" }] }`, and answer:

```json
{ "users": [{ "id": "7", "name": "Sara", "details": "sara@example.com" }] }
```

`details` is optional. It tells people with the same name apart.
