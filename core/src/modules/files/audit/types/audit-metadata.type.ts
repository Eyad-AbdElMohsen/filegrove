/**
 * Extra facts about an event, such as the previous name. Clients see them, so
 * a user is always named by the external id.
 */
export type AuditMetadata = Record<string, string | boolean | null>;
