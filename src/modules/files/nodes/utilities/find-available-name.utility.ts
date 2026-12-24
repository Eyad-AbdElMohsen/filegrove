import { extname } from 'node:path/posix';
import { NODE_NAME_MAX_LENGTH } from '../../data/constants/node-limits.constant.js';
import { NodeType } from '../../data/enums/node-type.enum.js';
import type { NamedNode } from '../../data/types/named-node.type.js';

/** Longer endings are treated as part of the name. */
const EXTENSION_MAX_LENGTH = 20;

/** Returns the name itself when free, or the first free `name (1).ext`. */
export function findAvailableName(
  { type, name }: NamedNode,
  takenNames: ReadonlySet<string>,
): string {
  if (!takenNames.has(name)) {
    return name;
  }

  const extension = type === NodeType.File ? findExtension(name) : '';
  const stem = name.slice(0, name.length - extension.length);
  let number = 1;
  let candidate = addNumber(stem, number, extension);

  while (takenNames.has(candidate)) {
    number += 1;
    candidate = addNumber(stem, number, extension);
  }

  return candidate;
}

function findExtension(name: string): string {
  const extension = extname(name);

  return extension.length <= EXTENSION_MAX_LENGTH ? extension : '';
}

function addNumber(stem: string, number: number, extension: string): string {
  const ending = ` (${number.toString()})${extension}`;
  // Array.from keeps characters such as emoji whole when the stem is cut.
  const shortStem = Array.from(stem)
    .slice(0, NODE_NAME_MAX_LENGTH - ending.length)
    .join('');

  return `${shortStem}${ending}`;
}
