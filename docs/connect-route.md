# The connect route

The browser asks your backend for a session through one small route. `@filegrove/sdk/server` has it ready. This page is for backends in other languages, which can write it in a few lines.

The default address is `/api/filegrove`. Both parts:

- take the user from your own session, never from the body, query or path;
- refuse a request without the header `X-Filegrove: 1` with 403 and `HEADER_MISSING`. A browser sends this header to another origin only after your CORS rules allow it, so allow only origins that you trust;
- answer with JSON and `Cache-Control: no-store`, never with a redirect to a sign-in page;
- answer errors as `{ "error": { "code": "…" } }`, with these:

| Status and code      | When                                                                            |
| -------------------- | ------------------------------------------------------------------------------- |
| 401 `NOT_SIGNED_IN`  | Nobody is signed in, or your app has blocked the user                           |
| 403 `HEADER_MISSING` | The header `X-Filegrove` is missing                                             |
| 403 `USER_SUSPENDED` | Filegrove refused the user with this code                                       |
| 404 `NOT_FOUND`      | Any other method or address                                                     |
| 502 `TOKEN_FAILED`   | Filegrove did not answer, or refused your key. Write the reason in your own log |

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

The token lasts 15 minutes. The browser calls the route again when it needs a new one, so ask Filegrove each time and never keep an answer.

`apiUrl` is the address of Filegrove as the browser sees it, without `/v1`.

## `GET /api/filegrove/users?query=sara`

Only needed when `canSearchUsers` is true. Find up to 100 people whom this user may share with, each only once. Save them with `PUT /v1/users` and the body `{ "users": [{ "id": "7", "name": "Sara" }] }`, and answer:

```json
{ "users": [{ "id": "7", "name": "Sara", "details": "sara@example.com" }] }
```

`details` is optional. It tells people with the same name apart.

## A complete example

In Python with Flask. `find_signed_in_user` and `find_colleagues` are yours.

```python
import os
from urllib.parse import quote

import requests
from flask import Flask, jsonify, request

FILEGROVE_URL = os.environ["FILEGROVE_URL"]
# What browsers use, when it is another address.
PUBLIC_URL = os.environ.get("FILEGROVE_PUBLIC_URL", FILEGROVE_URL)
KEY = {"X-API-Key": os.environ["FILEGROVE_API_KEY"]}

app = Flask(__name__)


def refuse(status, code):
    return jsonify(error={"code": code}), status


@app.post("/api/filegrove")
def create_session():
    if request.headers.get("X-Filegrove") is None:
        return refuse(403, "HEADER_MISSING")

    user = find_signed_in_user()
    if user is None:
        return refuse(401, "NOT_SIGNED_IN")

    user_id = str(user.id)
    try:
        answer = requests.post(
            f"{FILEGROVE_URL}/v1/users/{quote(user_id, safe='')}/tokens",
            headers=KEY,
            json={"name": user.name},
            timeout=30,
        )
        body = answer.json()
    except requests.RequestException:
        app.logger.exception("Filegrove did not answer")
        return refuse(502, "TOKEN_FAILED")

    if not answer.ok:
        code = body["error"]["code"]
        if code == "USER_SUSPENDED":
            return refuse(403, code)
        app.logger.error("Filegrove refused: %s", code)
        return refuse(502, "TOKEN_FAILED")

    return jsonify(
        apiUrl=PUBLIC_URL,
        userId=user_id,
        token=body["token"],
        canSearchUsers=True,
    )


@app.get("/api/filegrove/users")
def search_users():
    if request.headers.get("X-Filegrove") is None:
        return refuse(403, "HEADER_MISSING")

    user = find_signed_in_user()
    if user is None:
        return refuse(401, "NOT_SIGNED_IN")

    found = find_colleagues(user, request.args.get("query", ""))
    # Filegrove refuses a list that names someone twice.
    people = list({p.id: p for p in found}.values())[:100]
    if people:
        try:
            requests.put(
                f"{FILEGROVE_URL}/v1/users",
                headers=KEY,
                json={"users": [{"id": str(p.id), "name": p.name} for p in people]},
                timeout=30,
            ).raise_for_status()
        except requests.RequestException:
            app.logger.exception("Filegrove did not save the people")
            return refuse(502, "TOKEN_FAILED")

    return jsonify(
        users=[{"id": str(p.id), "name": p.name, "details": p.email} for p in people]
    )


@app.after_request
def keep_no_copy(response):
    if request.path.startswith("/api/filegrove"):
        response.headers["Cache-Control"] = "no-store"
    return response
```
