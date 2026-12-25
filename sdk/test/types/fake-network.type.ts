export interface SentRequest {
  method: string;
  url: string;
  headers: Headers;
  body: unknown;
}

/** Answers one request. Throws to play a network that is down. */
export type Answer = (request: SentRequest) => Promise<Response> | Response;
