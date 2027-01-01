import type { LinkAccess } from '@filegrove/sdk';

type AccessAbove = {
  role: NonNullable<LinkAccess['effectiveRole']>;
  sourceNodeId: string | null;
};

/**
 * What the link of a folder above allows. The highest role counts, so the item
 * can only add to it. Null when no folder above is open.
 */
export function getAccessAbove(
  { effectiveRole, sourceNodeId }: LinkAccess,
  nodeId: string,
): AccessAbove | null {
  return effectiveRole && sourceNodeId !== nodeId
    ? { role: effectiveRole, sourceNodeId }
    : null;
}
