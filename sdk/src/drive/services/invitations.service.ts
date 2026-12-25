import type { Invitation, Node } from '../../api/types/model.type.js';
import type { CallOptions, Page } from '../../api/types/page.type.js';
import { toUserId } from '../../api/utilities/to-user-id.utility.js';
import type { DriveContext } from '../types/drive-context.type.js';
import type {
  InvitationListOptions,
  NewInvitation,
} from '../types/invitation-options.type.js';

/** Offers to become the owner of a node. */
export class InvitationsService {
  constructor(private readonly context: DriveContext) {}

  list({
    direction,
    limit,
    cursor,
    signal,
  }: InvitationListOptions = {}): Promise<Page<Invitation>> {
    return this.context.api.request('get', '/v1/ownership-invitations', {
      query: { direction, limit, cursor },
      signal,
    });
  }

  /** Makes the other user an editor at once, and the owner if they accept. */
  async send(
    { nodeId, toUserId: userId }: NewInvitation,
    { signal }: CallOptions = {},
  ): Promise<Invitation> {
    const invitation = await this.context.api.request(
      'post',
      '/v1/ownership-invitations',
      { body: { nodeId, toUserId: toUserId(userId) }, signal },
    );
    this.context.reportChange({ action: 'offer', nodeIds: [nodeId] });

    return invitation;
  }

  async accept(
    invitationId: string,
    { signal }: CallOptions = {},
  ): Promise<Node> {
    const node = await this.context.api.request(
      'post',
      '/v1/ownership-invitations/{invitationId}/accept',
      { path: { invitationId }, signal },
    );
    this.context.reportChange({ action: 'takeOver', nodeIds: [node.id] });

    return node;
  }

  /** For the user who received it. */
  async decline(
    invitationId: string,
    { signal }: CallOptions = {},
  ): Promise<void> {
    await this.context.api.request(
      'post',
      '/v1/ownership-invitations/{invitationId}/decline',
      { path: { invitationId }, signal },
    );
    this.context.reportChange({ action: 'offer', nodeIds: [] });
  }

  /** For the user who sent it. */
  async cancel(
    invitationId: string,
    { signal }: CallOptions = {},
  ): Promise<void> {
    await this.context.api.request(
      'post',
      '/v1/ownership-invitations/{invitationId}/cancel',
      { path: { invitationId }, signal },
    );
    this.context.reportChange({ action: 'offer', nodeIds: [] });
  }
}
