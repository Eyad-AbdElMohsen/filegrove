import type { SharedLink } from '@filegrove/sdk';

const ID = '[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}';
const ID_PATTERN = new RegExp(`^${ID}$`);
const TOKEN_PATTERN = new RegExp(`^${ID}\\.[\\w-]{43}$`);

/** Reads `#node=<id>` or `#share=<token>`. Null when a part is missing. */
export function readSharedLink(hash: string): SharedLink | null {
  const parameters = new URLSearchParams(hash.slice(1));
  const nodeId = parameters.get('node');
  const token = parameters.get('share');

  if (token !== null && TOKEN_PATTERN.test(token)) {
    return { token };
  }

  return nodeId !== null && ID_PATTERN.test(nodeId) ? { nodeId } : null;
}
