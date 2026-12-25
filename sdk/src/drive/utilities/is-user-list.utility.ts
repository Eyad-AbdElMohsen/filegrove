import type { FoundUsers } from '../types/drive-session.type.js';

export function isUserList(value: unknown): value is FoundUsers {
  const answer = value as Partial<Record<keyof FoundUsers, unknown>> | null;

  return typeof answer?.userId === 'string' && Array.isArray(answer.users);
}
