import type { LinkSetting } from '../../permissions/types/link-setting.type.js';

export interface NodeLinkAccess {
  /** Set on the item itself. */
  ownSetting: LinkSetting | null;
  /** The highest one that applies, from the item or a folder above it. */
  effectiveSetting: LinkSetting | null;
}
