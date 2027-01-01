# Go to production

On your computer, one command started everything. On a server, you need a PostgreSQL 16 database, a storage bucket, and new secrets.

> [`compose.yaml`](compose.yaml) is for local use. Its password, API key and secrets are public, so do not deploy it as it is.

## Deploy

1. Use the image `ghcr.io/eyad-abdelmohsen/filegrove:0.1.0`, with the version that you tested and not `latest`. Have the database and [the bucket](#your-storage) ready.
2. Set the variables from [.env.example](../core/.env.example), with new random values for `API_KEY`, `USER_TOKEN_SECRET` and `SHARE_LINK_SECRET`. [Your storage](#your-storage) explains the ones that begin with `STORAGE_`.
3. Before each new version, run the image once with the command `npm run migration:deploy`.
4. Start the image. It listens on port 3000, and `/v1/health` tells if it is ready. Put HTTPS in front of it, and set `TRUSTED_PROXY_COUNT`.
5. Set `ALLOWED_ORIGINS` to the address of your frontend.
6. Tell your backend where Filegrove is now:

| Setting                | What it is                                                                                            |
| ---------------------- | ----------------------------------------------------------------------------------------------------- |
| `FILEGROVE_URL`        | The address that your backend uses, such as `http://filegrove:3000` inside Docker                     |
| `FILEGROVE_PUBLIC_URL` | The address that browsers use, such as `https://files.example.com`. Without it, it is `FILEGROVE_URL` |
| `FILEGROVE_API_KEY`    | The `API_KEY` of Filegrove                                                                            |

Two details about the server:

- The database user must own the database, because the migrations add the PostgreSQL extensions `pg_trgm` and `btree_gin`. Otherwise ask an administrator to add both first.
- `TRUSTED_PROXY_COUNT` is the number of proxies in front of Filegrove. With it, wrong passwords of links are counted for each visitor and not for the proxy. Each API container counts on its own.

## Your storage

Filegrove keeps files in Amazon S3, or in a server with the same API. Docker Compose starts [SeaweedFS](https://github.com/seaweedfs/seaweedfs). For your own bucket:

- Set the `STORAGE_*` variables from [.env.example](../core/.env.example). On Amazon S3, leave out `STORAGE_ENDPOINT`.
- Browsers must reach your storage too. If they use another address than Filegrove does, set `STORAGE_PUBLIC_ENDPOINT` to it.
- Use a private bucket without versioning. Otherwise storage keeps the bytes of deleted files.
- On Amazon S3, allow these actions: `s3:PutObject`, `s3:GetObject`, `s3:DeleteObject`, `s3:ListBucket`, `s3:AbortMultipartUpload` and `s3:ListMultipartUploadParts`.
- Allow `PUT` from your web origins in the CORS rules of the bucket.
- Add a lifecycle rule that deletes incomplete multipart uploads after 8 days. An upload lasts 7 days.
- Add a lifecycle rule that deletes everything under `zips/` after 2 days. Filegrove deletes zips itself, and this catches one that a crash left behind.

**Back up both the database and the bucket.** Files are at `files/<fileId>`, without folders or names. The names and the tree are only in the database, so one without the other is not enough.

## Settings

Filegrove reads its settings from environment variables. [.env.example](../core/.env.example) lists all of them. These are the ones that change what your users can do:

| Setting                       | Default    | What it does                                                        |
| ----------------------------- | ---------- | ------------------------------------------------------------------- |
| `DEFAULT_STORAGE_LIMIT_BYTES` | 1 GiB      | Space for a new user. Your backend can send another limit per user. |
| `UPLOAD_MAX_FILE_SIZE_BYTES`  | about 5 TB | The largest file.                                                   |
| `UPLOAD_ALLOWED_MIME_TYPES`   | all types  | A list such as `image/*,application/pdf`.                           |
| `TRASH_RETENTION_DAYS`        | 30         | Days in trash before an item is deleted for good.                   |
| `ALLOWED_ORIGINS`             | none       | Web addresses that may call the API from a browser.                 |

The type is what the client says about the file. Filegrove does not look inside, so do not use the list as protection against harmful files. New limits apply to new uploads only.

---

To look something up, go back to [the documentation](README.md).
