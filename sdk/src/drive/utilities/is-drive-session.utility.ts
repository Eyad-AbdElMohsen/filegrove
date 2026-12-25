import type { DriveSession } from '../types/drive-session.type.js';

export function isDriveSession(value: unknown): value is DriveSession {
  const session = value as Partial<DriveSession> | null;

  return (
    typeof session?.apiUrl === 'string' &&
    typeof session.userId === 'string' &&
    typeof session.token === 'string'
  );
}
