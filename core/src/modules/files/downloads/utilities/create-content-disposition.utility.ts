import type { Disposition } from '../enums/disposition.enum.js';

/** Percent-encodes what encodeURIComponent leaves but the header forbids. */
const FORBIDDEN_CHARACTERS = /['()*]/g;

/** Builds the header that carries the file name, in any language (RFC 6266). */
export function createContentDisposition(
  disposition: Disposition,
  fileName: string,
): string {
  const encodedName = encodeURIComponent(fileName).replace(
    FORBIDDEN_CHARACTERS,
    (character) => `%${character.charCodeAt(0).toString(16).toUpperCase()}`,
  );

  return `${disposition}; filename*=UTF-8''${encodedName}`;
}
