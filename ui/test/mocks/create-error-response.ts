import type { FailureCode } from '@filegrove/sdk';
import { HttpResponse } from 'msw';

export function createErrorResponse(
  status: number,
  code: FailureCode,
): HttpResponse<{ error: { code: FailureCode; message: string } }> {
  return HttpResponse.json({ error: { code, message: code } }, { status });
}
