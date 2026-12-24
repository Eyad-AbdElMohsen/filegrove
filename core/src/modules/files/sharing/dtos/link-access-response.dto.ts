import { NodeRole } from '../../permissions/enums/node-role.enum.js';
import type { NodeLinkAccess } from '../types/node-link-access.type.js';

export class LinkAccessResponseDto {
  /** What is set on the item itself. Null when it is off or has stopped. */
  role: NodeRole | null;

  /** What the link allows now, including what a folder above opens. */
  effectiveRole: NodeRole | null;

  /**
   * The item itself, or the folder above it that gives the effective role. Null
   * when you have no role of your own on that folder.
   */
  sourceNodeId: string | null;

  static fromLinkAccess({
    ownRole,
    effective,
  }: NodeLinkAccess): LinkAccessResponseDto {
    return {
      role: ownRole,
      effectiveRole: effective?.role ?? null,
      sourceNodeId: effective?.sourceNodeId ?? null,
    };
  }
}
