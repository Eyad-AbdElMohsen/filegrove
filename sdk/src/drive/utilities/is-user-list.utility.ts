import type { FoundUser } from '../types/drive-session.type.js';

export function isUserList(value: unknown): value is { users: FoundUser[] } {
  return Array.isArray((value as { users?: unknown } | null)?.users);
}
