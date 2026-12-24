import type { INestApplication } from '@nestjs/common';
import request from 'supertest';
import type { Response, Test } from 'supertest';
import type { App } from 'supertest/types.js';
import type { NodeResponseDto } from '../../src/modules/files/nodes/dtos/node-response.dto.js';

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

  rename(nodeId: string, name: string): Test {
    return this.authorize(
      request(this.app.getHttpServer()).patch(`/v1/nodes/${nodeId}`),
    ).send({ name });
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

  async createFolder(
    name: string,
    parentId?: string | null,
  ): Promise<NodeResponseDto> {
    const response = await this.post('/folders', { name, parentId }).expect(
      201,
    );

    return response.body as NodeResponseDto;
  }

  async listTrash(): Promise<string[]> {
    const response = await this.get('/nodes?section=trash').expect(200);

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
