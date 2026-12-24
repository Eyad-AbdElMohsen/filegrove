import { createInvalidCursorException } from './create-invalid-cursor-exception.utility.js';

const UNSAFE_CHARACTER = /[\p{Cc}\p{Cs}]/u;

/** Reads a cursor back. Clients can send anything, so the shape is checked. */
export function decodeCursor(cursor: string, valueCount: number): string[] {
  const sortValues = parseJson(Buffer.from(cursor, 'base64url').toString());

  if (!isStringList(sortValues) || sortValues.length !== valueCount) {
    throw createInvalidCursorException();
  }

  return sortValues;
}

function parseJson(text: string): unknown {
  try {
    return JSON.parse(text) as unknown;
  } catch {
    return null;
  }
}

function isStringList(value: unknown): value is string[] {
  return (
    Array.isArray(value) &&
    value.every(
      (item) => typeof item === 'string' && !UNSAFE_CHARACTER.test(item),
    )
  );
}
