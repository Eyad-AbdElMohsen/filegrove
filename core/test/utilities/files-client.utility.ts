import type { INestApplication } from '@nestjs/common';
import request from 'supertest';
import type { Response, Test } from 'supertest';
import type { App } from 'supertest/types.js';
import type { NodeResponseDto } from '../../src/modules/files/nodes/dtos/node-response.dto.js';
import type { InvitationResponseDto } from '../../src/modules/files/ownership/dtos/invitation-response.dto.js';
import type { UploadResponseDto } from '../../src/modules/files/uploads/dtos/upload-response.dto.js';
import { TEST_API_KEY } from '../constants/test-environment.constant.js';
import { sendPart } from './send-part.utility.js';

/** Calls the files API as one user. */
export class FilesClient {
  constructor(
    private readonly app: INestApplication<App>,
    private readonly token: string,
    readonly externalId: string,
  ) {}

  get(path: string): Test {
    return this.authorize(request(this.app.getHttpServer()).get(`/v1${path}`));
  }

  post(path: string, body: object): Test {
    return this.authorize(
      request(this.app.getHttpServer()).post(`/v1${path}`),
    ).send(body);
  }

  patch(path: string, body: object): Test {
    return this.authorize(
      request(this.app.getHttpServer()).patch(`/v1${path}`),
    ).send(body);
  }

  deletePath(path: string): Test {
    return this.authorize(
      request(this.app.getHttpServer()).delete(`/v1${path}`),
    );
  }

  rename(nodeId: string, name: string): Test {
    return this.patch(`/nodes/${nodeId}`, { name });
  }

  move(nodeIds: string[], destinationId: string | null): Test {
    return this.post('/nodes/move', { nodeIds, destinationId });
  }

  group(name: string, nodeIds: string[]): Test {
    return this.post('/nodes/group', { name, nodeIds });
  }

  trash(...nodeIds: string[]): Test {
    return this.post('/nodes/trash', { nodeIds });
  }

  restore(...nodeIds: string[]): Test {
    return this.post('/nodes/restore', { nodeIds });
  }

  delete(...nodeIds: string[]): Test {
    return this.post('/nodes/delete', { nodeIds });
  }

  remove(...nodeIds: string[]): Test {
    return this.post('/nodes/remove', { nodeIds });
  }

  /** The host app does this, with its API key. */
  async setStorageLimit(storageLimitBytes: number): Promise<void> {
    await request(this.app.getHttpServer())
      .put(`/v1/users/${this.externalId}`)
      .set('X-API-Key', TEST_API_KEY)
      .send({ name: 'Mona', storageLimitBytes })
      .expect(200);
  }

  async startUpload(
    sizeBytes: number,
    parentId?: string,
    fileName = 'report.pdf',
  ): Promise<UploadResponseDto> {
    const response = await this.post('/uploads', {
      fileName,
      sizeBytes,
      parentId,
    }).expect(201);

    return response.body as UploadResponseDto;
  }

  async startReplacement(
    { id, fileId }: NodeResponseDto,
    sizeBytes: number,
  ): Promise<UploadResponseDto> {
    const response = await this.post(`/nodes/${id}/content`, {
      fileId,
      sizeBytes,
    }).expect(201);

    return response.body as UploadResponseDto;
  }

  completeUpload(uploadId: string): Test {
    return this.post(`/uploads/${uploadId}/complete`, {});
  }

  /** Uploads a file of one part, from start to end. */
  async uploadFile(
    name: string,
    sizeBytes: number,
    parentId?: string,
  ): Promise<NodeResponseDto> {
    const { id, parts } = await this.startUpload(sizeBytes, parentId, name);
    await sendPart(parts[0]?.url ?? '', sizeBytes);
    const response = await this.completeUpload(id).expect(200);

    return response.body as NodeResponseDto;
  }

  abortUpload(uploadId: string): Test {
    return this.authorize(
      request(this.app.getHttpServer()).delete(`/v1/uploads/${uploadId}`),
    );
  }

  setGrant(nodeId: string, externalId: string, role: string): Test {
    return this.authorize(
      request(this.app.getHttpServer()).put(
        `/v1/nodes/${nodeId}/grants/${externalId}`,
      ),
    ).send({ role });
  }

  removeGrant(nodeId: string, externalId: string): Test {
    return this.authorize(
      request(this.app.getHttpServer()).delete(
        `/v1/nodes/${nodeId}/grants/${externalId}`,
      ),
    );
  }

  setLinkAccess(nodeId: string, role: string | null | undefined): Test {
    return this.authorize(
      request(this.app.getHttpServer()).put(`/v1/nodes/${nodeId}/link-access`),
    ).send({ role });
  }

  async offer(
    nodeId: string,
    recipient: FilesClient,
  ): Promise<InvitationResponseDto> {
    const response = await this.post('/ownership-invitations', {
      nodeId,
      externalId: recipient.externalId,
    }).expect(201);

    return response.body as InvitationResponseDto;
  }

  answer(invitationId: string, answer: 'accept' | 'cancel' | 'decline'): Test {
    return this.post(`/ownership-invitations/${invitationId}/${answer}`, {});
  }

  async search(name: string): Promise<string[]> {
    const response = await this.get(
      `/search?name=${encodeURIComponent(name)}`,
    ).expect(200);

    return (response.body as { items: NodeResponseDto[] }).items.map(
      (node) => node.name,
    );
  }

  star(nodeId: string): Test {
    return this.authorize(
      request(this.app.getHttpServer()).put(`/v1/nodes/${nodeId}/star`),
    );
  }

  /** The host app does this, with its API key. */
  transferTo(recipient: FilesClient): Test {
    return request(this.app.getHttpServer())
      .post(`/v1/users/${this.externalId}/transfer`)
      .set('X-API-Key', TEST_API_KEY)
      .send({ toExternalId: recipient.externalId });
  }

  /** The host app does this, with its API key. */
  async suspend(): Promise<void> {
    await request(this.app.getHttpServer())
      .post(`/v1/users/${this.externalId}/suspend`)
      .set('X-API-Key', TEST_API_KEY)
      .expect(200);
  }

  async createFolder(
    name: string,
    parentId?: string | null,
  ): Promise<NodeResponseDto> {
    const response = await this.post('/folders', { name, parentId }).expect(
      201,
    );

    return response.body as NodeResponseDto;
  }

  listTrash(): Promise<string[]> {
    return this.listSection('trash');
  }

  async listSection(section: string): Promise<string[]> {
    const response = await this.get(`/nodes?section=${section}`).expect(200);

    return (response.body as { items: NodeResponseDto[] }).items.map(
      ({ name }) => name,
    );
  }

  async listNames(folderId: string | null): Promise<string[]> {
    const response: Response = await this.get(
      folderId ? `/nodes/${folderId}/children` : '/nodes?section=myFiles',
    ).expect(200);

    return (response.body as { items: NodeResponseDto[] }).items.map(
      ({ name }) => name,
    );
  }

  private authorize(test: Test): Test {
    return test.set('Authorization', `Bearer ${this.token}`);
  }
}
