import type { DriveSession, FoundUser } from '@filegrove/sdk';
import { API_URL } from './api-url.constant.js';

export const MONA: FoundUser = { id: 'mona', name: 'Mona' };

/** The people whom the backend of the app finds. */
export const PEOPLE: FoundUser[] = [
  MONA,
  { id: 'ali', name: 'Ali', details: 'ali@app.test' },
  { id: 'sara', name: 'Sara' },
];

/** What the route in the backend of the app answers when Mona is signed in. */
export const MONA_SESSION: DriveSession = {
  apiUrl: API_URL,
  canSearchUsers: true,
  token: 'token-of-mona',
  userId: MONA.id,
};
