import { NodeRole } from '../../permissions/enums/node-role.enum.js';
import type { NodeLinkAccess } from '../types/node-link-access.type.js';

export class LinkAccessResponseDto {
  /** What is set on the item itself. Null when it is off or has stopped. */
  role: NodeRole | null;

  /** What the link allows now, including what a folder above opens. */
  effectiveRole: NodeRole | null;

  /** The item itself, or the folder above it that gives the effective role. */
  sourceNodeId: string | null;

  static fromLinkAccess({
    ownSetting,
    effectiveSetting,
  }: NodeLinkAccess): LinkAccessResponseDto {
    return {
      role: ownSetting?.role ?? null,
      effectiveRole: effectiveSetting?.role ?? null,
      sourceNodeId: effectiveSetting?.sourceNodeId ?? null,
    };
  }
}
