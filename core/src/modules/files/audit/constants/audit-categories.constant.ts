import { AuditAction } from '../enums/audit-action.enum.js';
import { AuditCategory } from '../enums/audit-category.enum.js';

/** A new action does not compile until it has a category here. */
export const AUDIT_CATEGORIES: Record<AuditAction, AuditCategory> = {
  [AuditAction.FolderCreated]: AuditCategory.Content,
  [AuditAction.FileUploaded]: AuditCategory.Content,
  [AuditAction.ContentReplaced]: AuditCategory.Content,
  [AuditAction.NodeRenamed]: AuditCategory.Content,
  [AuditAction.NodesMoved]: AuditCategory.Content,
  [AuditAction.GrantSet]: AuditCategory.Access,
  [AuditAction.GrantRemoved]: AuditCategory.Access,
  [AuditAction.LinkAccessSet]: AuditCategory.Access,
  [AuditAction.ShareLinkCreated]: AuditCategory.Access,
  [AuditAction.ShareLinkUpdated]: AuditCategory.Access,
  [AuditAction.ShareLinkDeleted]: AuditCategory.Access,
  [AuditAction.OwnershipOffered]: AuditCategory.Access,
  [AuditAction.OwnershipAccepted]: AuditCategory.Access,
  [AuditAction.OwnershipDeclined]: AuditCategory.Access,
  [AuditAction.OwnershipCancelled]: AuditCategory.Access,
  [AuditAction.DriveTransferred]: AuditCategory.Access,
  [AuditAction.NodesTrashed]: AuditCategory.Deletion,
  [AuditAction.NodesRestored]: AuditCategory.Deletion,
  [AuditAction.NodesRemoved]: AuditCategory.Deletion,
  [AuditAction.NodesReturned]: AuditCategory.Deletion,
  [AuditAction.NodesDeleted]: AuditCategory.Deletion,
};
