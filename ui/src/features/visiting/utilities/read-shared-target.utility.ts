import type { SharedTarget } from '../types/shared-target.type.js';

const ID = '[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}';
const ID_PATTERN = new RegExp(`^${ID}$`);
const TOKEN_PATTERN = new RegExp(`^${ID}\\.[\\w-]{43}$`);

/** Reads `#node=<id>` or `#share=<token>`. Null when a part is missing. */
export function readSharedTarget(hash: string): SharedTarget | null {
  const parameters = new URLSearchParams(hash.slice(1));
  const nodeId = parameters.get('node');
  const token = parameters.get('share');

  if (token !== null && TOKEN_PATTERN.test(token)) {
    return { kind: 'shareLink', token };
  }

  return nodeId !== null && ID_PATTERN.test(nodeId)
    ? { kind: 'node', nodeId }
    : null;
}
