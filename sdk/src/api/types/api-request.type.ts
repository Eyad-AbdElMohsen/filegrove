import type { paths } from '../generated/filegrove-api.type.js';

/** One route of core, such as `Operation<'/v1/folders', 'post'>`. */
export type Operation<
  Path extends keyof paths,
  Method extends keyof paths[Path],
> = paths[Path][Method];

export type MethodOf<Path extends keyof paths> = Extract<
  {
    [Method in keyof paths[Path]]: paths[Path][Method] extends {
      responses: object;
    }
      ? Method
      : never;
  }[keyof paths[Path]],
  'delete' | 'get' | 'patch' | 'post' | 'put'
>;

type PathOf<Route> = Route extends { parameters: { path: infer Path } }
  ? { path: Path }
  : { path?: undefined };

type QueryOf<Route> = Route extends { parameters: { query: infer Query } }
  ? { query: Query }
  : Route extends { parameters: { query?: infer Query } }
    ? { query?: Query }
    : { query?: undefined };

type BodyOf<Route> = Route extends {
  requestBody: { content: { 'application/json': infer Body } };
}
  ? { body: Body }
  : Route extends { requestBody?: infer Optional }
    ? [NonNullable<Optional>] extends [never]
      ? { body?: undefined }
      : NonNullable<Optional> extends {
            content: { 'application/json': infer Body };
          }
        ? { body?: Body }
        : never
    : { body?: undefined };

export interface SendOptions {
  signal?: AbortSignal;
  timeoutMilliseconds?: number;
}

export type ApiRequest<Route> = BodyOf<Route> &
  PathOf<Route> &
  QueryOf<Route> &
  SendOptions & {
    /** Sending it twice does no harm. True for every `get`. */
    isRepeatable?: boolean;
  };

/** The JSON of a success. Undefined when there is none. */
export type ApiAnswer<Route> = Route extends {
  responses: Record<
    200 | 201 | 202,
    { content: { 'application/json': infer Answer } }
  >;
}
  ? Answer
  : Route extends {
        responses: { 200: { content: { 'application/json': infer Answer } } };
      }
    ? Answer
    : Route extends {
          responses: { 201: { content: { 'application/json': infer Answer } } };
        }
      ? Answer
      : Route extends {
            responses: {
              202: { content: { 'application/json': infer Answer } };
            };
          }
        ? Answer
        : undefined;
