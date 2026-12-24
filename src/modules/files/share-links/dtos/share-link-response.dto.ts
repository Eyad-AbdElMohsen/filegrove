import type { ShareLinkDetails } from '../types/share-link-details.type.js';

export class ShareLinkResponseDto {
  id: string;

  nodeId: string;

  creatorId: string;

  /** Put it in the address of your own share page. */
  token: string;

  hasPassword: boolean;

  expiresAt: Date | null;

  allowDownload: boolean;

  /** False when the link expired or its creator may no longer share. */
  isActive: boolean;

  createdAt: Date;

  static fromDetails({
    shareLink,
    token,
    isActive,
  }: ShareLinkDetails): ShareLinkResponseDto {
    return {
      id: shareLink.id,
      nodeId: shareLink.nodeId,
      creatorId: shareLink.creatorId,
      token,
      hasPassword: shareLink.passwordHash !== null,
      expiresAt: shareLink.expiresAt,
      allowDownload: shareLink.allowDownload,
      isActive,
      createdAt: shareLink.createdAt,
    };
  }
}
