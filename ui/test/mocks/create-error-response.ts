import { HttpResponse } from 'msw';
import type { Schemas } from '../../src/api/types/api-client.type.js';

export function createErrorResponse(
  status: number,
  code: Schemas['ErrorDto']['code'],
): HttpResponse<Schemas['ErrorResponseDto']> {
  return HttpResponse.json({ error: { code, message: code } }, { status });
}
