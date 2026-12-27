import type { components } from '../generated/filegrove-api.type.js';

type Schemas = components['schemas'];

/** A file or a folder. */
export type Node = Schemas['NodeResponseDto'];
/** A node with its owner and what the user may do with it. */
export type NodeView = Schemas['NodeViewResponseDto'];
/** A node with the folders above it. */
export type NodeDetails = Schemas['NodeDetailsResponseDto'];
export type Role = NodeView['role'];
export type Member = Schemas['MemberResponseDto'];
export type Access = Schemas['AccessResponseDto'];
export type LinkAccess = Schemas['LinkAccessResponseDto'];
export type ShareLink = Schemas['ShareLinkResponseDto'];
export type NewShareLink = Schemas['CreateShareLinkDto'];
export type ShareLinkChanges = Schemas['UpdateShareLinkDto'];
export type Invitation = Schemas['InvitationResponseDto'];
/** What a visitor without an account sees of a node. */
export type PublicNode = Schemas['PublicNodeResponseDto'];
export type StorageUsage = Schemas['StorageUsageResponseDto'];
export type StoredFile = Schemas['StoredFileResponseDto'];
export type RemovalPreview = Schemas['RemovalPreviewResponseDto'];
export type FileUrl = Schemas['FileUrlResponseDto'];
export type User = Schemas['UserResponseDto'];
/** A user and how much storage they use. */
export type UserDetails = Schemas['UserDetailsResponseDto'];
export type UserToSave = Schemas['ListedUserDto'];
export type UserChanges = Schemas['UpdateUserDto'];
export type AuditEvent = Schemas['AuditEventResponseDto'];
/** Days that audit events stay. `null` means forever. */
export type AuditRetention = Schemas['AuditRetentionResponseDto'];
export type AuditRetentionChanges = Schemas['UpdateAuditRetentionDto'];
/** An upload that core has started. */
export type StartedUpload = Schemas['UploadResponseDto'];
/** An upload that is not complete. */
export type OpenUpload = Schemas['OpenUploadResponseDto'];
export type SignedPart = Schemas['SignedPartResponseDto'];
