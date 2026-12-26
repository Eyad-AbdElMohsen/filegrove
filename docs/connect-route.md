# The connect route

Is your backend written in Python, PHP, Go or something else? Then you write one small route yourself. The browser calls it to ask who is signed in. In JavaScript, `@filegrove/sdk/server` has it ready, and you do not need this page.

The rest is in [Get started](get-started.md), with one difference: in step 2, make the packages and set the two variables, but do not install the SDK in your backend.

There is [a complete example](#a-complete-example) in Python at the end.

## The rules

The default address is `/api/filegrove`. The route has two parts: `POST` gives the browser a token, and `GET` under `/users` finds people to share with. Both parts:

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

No body. Ask Filegrove for a token with `POST /v1/users/:userId/tokens`, the header `X-API-Key` and the body `{ "name": "Eyad" }`. This also creates the user. Then answer:

```json
{
  "apiUrl": "https://files.example.com",
  "userId": "42",
  "token": "…",
  "canSearchUsers": true
}
```

The token lasts 15 minutes. The browser calls the route again when it needs a new one, so ask Filegrove each time and never keep an answer.

`apiUrl` is the address of Filegrove as the browser sees it, without `/v1`. `userId` is the id of the user in your app, always as a string. Never make a string of an id that is missing: everyone without one would share one drive.

## `GET /api/filegrove/users?query=sara`

Only needed when `canSearchUsers` is true. Find up to 100 people whom this user may share with, each only once. Save them with `PUT /v1/users` and the body `{ "users": [{ "id": "7", "name": "Sara" }] }`, and answer:

```json
{
  "userId": "42",
  "users": [{ "id": "7", "name": "Sara", "details": "sara@example.com" }]
}
```

`userId` is the user who is signed in, as in the session. With it, the browser notices when someone else has signed in meanwhile. `details` is optional. It tells people with the same name apart.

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


class Refusal(Exception):
    def __init__(self, status, code):
        super().__init__(code)
        self.status = status
        self.code = code


@app.errorhandler(Refusal)
def answer_refusal(refusal):
    return jsonify(error={"code": refusal.code}), refusal.status


def require_user():
    if request.headers.get("X-Filegrove") is None:
        raise Refusal(403, "HEADER_MISSING")

    user = find_signed_in_user()
    if user is None:
        raise Refusal(401, "NOT_SIGNED_IN")

    return user


def to_user_id(value):
    # str(None) is "None", and everyone without an id would share one drive.
    if value is None or value == "":
        raise ValueError("This user has no id")

    return str(value)


def ask_filegrove(method, path, body):
    try:
        answer = requests.request(
            method,
            f"{FILEGROVE_URL}{path}",
            headers=KEY,
            json=body,
            timeout=30,
            # The key must not go to another address.
            allow_redirects=False,
        )
        result = answer.json()
    except requests.RequestException as error:
        app.logger.exception("Filegrove did not answer")
        raise Refusal(502, "TOKEN_FAILED") from error

    if answer.status_code in (200, 201):
        return result

    code = result.get("error", {}).get("code")
    if code == "USER_SUSPENDED":
        raise Refusal(403, code)

    app.logger.error("Filegrove answered %s %s", answer.status_code, code)
    raise Refusal(502, "TOKEN_FAILED")


@app.post("/api/filegrove")
def create_session():
    user = require_user()
    user_id = to_user_id(user.id)
    session = ask_filegrove(
        "POST",
        f"/v1/users/{quote(user_id, safe='')}/tokens",
        {"name": user.name},
    )

    return jsonify(
        apiUrl=PUBLIC_URL,
        userId=user_id,
        token=session["token"],
        canSearchUsers=True,
    )


@app.get("/api/filegrove/users")
def search_users():
    user = require_user()
    found = find_colleagues(user, request.args.get("query", ""))
    # Filegrove refuses a list that names someone twice.
    people = list({to_user_id(person.id): person for person in found}.items())[:100]

    if people:
        users = [{"id": id, "name": person.name} for id, person in people]
        ask_filegrove("PUT", "/v1/users", {"users": users})

    return jsonify(
        userId=to_user_id(user.id),
        users=[
            {"id": id, "name": person.name, "details": person.email}
            for id, person in people
        ],
    )


@app.after_request
def keep_no_copy(response):
    if request.path.startswith("/api/filegrove"):
        response.headers["Cache-Control"] = "no-store"
    return response
```
