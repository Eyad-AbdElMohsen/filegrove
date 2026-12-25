import type { INestApplication } from '@nestjs/common';
import type { App } from 'supertest/types.js';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import type { NodeDetailsResponseDto } from '../../src/modules/files/nodes/dtos/node-details-response.dto.js';
import type { NodeResponseDto } from '../../src/modules/files/nodes/dtos/node-response.dto.js';
import type { InvitationPageResponseDto } from '../../src/modules/files/ownership/dtos/invitation-page-response.dto.js';
import { countQueries } from '../utilities/count-queries.utility.js';
import { createFilesClient } from '../utilities/create-files-client.utility.js';
import { createTestApplication } from '../utilities/create-test-application.utility.js';
import type { FilesClient } from '../utilities/files-client.utility.js';

/** Ali owns the items and offers them to Mona or Omar. */
describe('Ownership invitations', () => {
  let app: INestApplication<App>;
  let ali: FilesClient;
  let mona: FilesClient;
  let omar: FilesClient;
  let folder: NodeResponseDto;
  let file: NodeResponseDto;

  beforeAll(async () => {
    app = await createTestApplication();
  });

  afterAll(async () => {
    await app.close();
  });

  beforeEach(async () => {
    [ali, mona, omar] = await Promise.all([
      createFilesClient(app),
      createFilesClient(app),
      createFilesClient(app),
    ]);
    folder = await ali.createFolder('Folder');
    file = await ali.uploadFile('report.pdf', 10, folder.id);
  });

  async function getNode(
    client: FilesClient,
    nodeId: string,
  ): Promise<NodeDetailsResponseDto> {
    const response = await client.get(`/nodes/${nodeId}`).expect(200);

    return response.body as NodeDetailsResponseDto;
  }

  async function getUsedBytes(client: FilesClient): Promise<number> {
    const response = await client.get('/storage/usage').expect(200);

    return (response.body as { usedBytes: number }).usedBytes;
  }

  async function listInvitations(
    client: FilesClient,
    query = '',
  ): Promise<InvitationPageResponseDto> {
    const response = await client
      .get(`/ownership-invitations${query}`)
      .expect(200);

    return response.body as InvitationPageResponseDto;
  }

  describe('offer', () => {
    it('makes the recipient an editor and changes nothing else', async () => {
      const invitation = await ali.offer(file.id, mona);

      expect(invitation).toMatchObject({
        node: { id: file.id, name: 'report.pdf' },
        from: { id: ali.userId },
        to: { id: mona.userId },
      });
      await mona.rename(file.id, 'renamed.pdf').expect(200);
      expect(await getNode(ali, file.id)).toMatchObject({
        ownerId: ali.userId,
      });
      expect(await getUsedBytes(ali)).toBe(10);
    });

    it('is only for the owner of the item', async () => {
      await ali.setGrant(file.id, omar.userId, 'editor').expect(200);

      await omar
        .post('/ownership-invitations', {
          nodeId: file.id,
          toUserId: mona.userId,
        })
        .expect(403);
    });

    it('refuses a second one while the first is open', async () => {
      const first = await ali.offer(file.id, mona);

      const response = await ali
        .post('/ownership-invitations', {
          nodeId: file.id,
          toUserId: omar.userId,
        })
        .expect(409);
      expect(response.body).toMatchObject({
        error: { code: 'INVITATION_PENDING' },
      });

      await ali.answer(first.id, 'cancel').expect(204);
      await ali.offer(file.id, omar);
    });

    it('allows only one of two at the same time', async () => {
      const responses = await Promise.all(
        [mona, omar].map(({ userId: toUserId }) =>
          ali.post('/ownership-invitations', { nodeId: file.id, toUserId }),
        ),
      );

      expect(responses.map(({ status }) => status).sort()).toEqual([201, 409]);
    });

    it('refuses the owner and suspended users', async () => {
      await mona.suspend();

      const toOwner = await ali
        .post('/ownership-invitations', {
          nodeId: file.id,
          toUserId: ali.userId,
        })
        .expect(409);
      const toSuspended = await ali
        .post('/ownership-invitations', {
          nodeId: file.id,
          toUserId: mona.userId,
        })
        .expect(409);

      expect(toOwner.body).toMatchObject({ error: { code: 'ALREADY_OWNER' } });
      expect(toSuspended.body).toMatchObject({
        error: { code: 'USER_SUSPENDED' },
      });
    });
  });

  describe('accept', () => {
    it('moves the item and its space to the new owner', async () => {
      await mona.uploadFile('report.pdf', 1);
      const { id } = await ali.offer(file.id, mona);

      const response = await mona.answer(id, 'accept').expect(200);

      expect(response.body).toMatchObject({
        id: file.id,
        name: 'report (1).pdf',
        parentId: null,
      });
      expect(await mona.listNames(null)).toEqual([
        'report (1).pdf',
        'report.pdf',
      ]);
      expect(await ali.listNames(folder.id)).toEqual([]);
      expect(await getUsedBytes(ali)).toBe(0);
      expect(await getUsedBytes(mona)).toBe(11);
    });

    it('keeps the previous owner as an editor', async () => {
      const { id } = await ali.offer(file.id, mona);
      await mona.answer(id, 'accept').expect(200);

      await ali.rename(file.id, 'renamed.pdf').expect(200);
      await ali.trash(file.id).expect(403);
    });

    it('moves a folder with its contents, which keep their owner', async () => {
      const { id } = await ali.offer(folder.id, mona);

      await mona.answer(id, 'accept').expect(200);

      const child = await getNode(mona, file.id);
      expect(child).toMatchObject({
        ownerId: ali.userId,
        parentId: folder.id,
      });
      expect((await getNode(mona, folder.id)).ownerId).toBe(mona.userId);
      expect(await mona.listNames(null)).toEqual(['Folder']);
      expect(await ali.listNames(null)).toEqual([]);
      expect(await getUsedBytes(ali)).toBe(10);
      expect(await getUsedBytes(mona)).toBe(0);
    });

    it('leaves the item in place when it is in the new drive already', async () => {
      const monasFolder = await mona.createFolder('Mona');
      await mona.setGrant(monasFolder.id, ali.userId, 'editor').expect(200);
      const shared = await ali.uploadFile('shared.pdf', 5, monasFolder.id);
      const { id } = await ali.offer(shared.id, mona);

      const response = await mona.answer(id, 'accept').expect(200);

      expect(response.body).toMatchObject({ parentId: monasFolder.id });
    });

    it('stays open when there is not enough space', async () => {
      await mona.setStorageLimit(9);
      const { id } = await ali.offer(file.id, mona);

      const response = await mona.answer(id, 'accept').expect(409);
      expect(response.body).toMatchObject({
        error: { code: 'QUOTA_EXCEEDED' },
      });
      expect((await listInvitations(mona)).items).toHaveLength(1);

      await mona.setStorageLimit(10);
      await mona.answer(id, 'accept').expect(200);
    });

    it.each(['accept', 'cancel', 'decline'] as const)(
      'gives one winner when it runs together with %s',
      async (other) => {
        const { id } = await ali.offer(file.id, mona);
        const client = other === 'cancel' ? ali : mona;

        const responses = await Promise.all([
          mona.answer(id, 'accept'),
          client.answer(id, other),
        ]);

        const wins = responses.filter(({ status }) => status < 300);
        expect(wins).toHaveLength(1);
        // 409 asks to try again, when the item changed drive meanwhile.
        expect([404, 409]).toContain(
          responses.find(({ status }) => status >= 300)?.status,
        );
        await client.answer(id, other).expect(404);
      },
    );

    it('is only for the recipient', async () => {
      const { id } = await ali.offer(file.id, mona);

      await ali.answer(id, 'accept').expect(404);
      await omar.answer(id, 'accept').expect(404);
      await ali.answer(id, 'decline').expect(404);
      await mona.answer(id, 'cancel').expect(404);
    });
  });

  describe('end', () => {
    it.each(['cancel', 'decline'] as const)(
      'keeps the owner and the editor role after %s',
      async (answer) => {
        const { id } = await ali.offer(file.id, mona);

        await (answer === 'cancel' ? ali : mona).answer(id, answer).expect(204);

        await mona.answer(id, 'accept').expect(404);
        await mona.rename(file.id, 'renamed.pdf').expect(200);
        expect((await getNode(ali, file.id)).ownerId).toBe(ali.userId);
      },
    );

    it('ends when a folder above goes to trash, also after restore', async () => {
      const { id } = await ali.offer(file.id, mona);
      await ali.trash(folder.id).expect(200);

      await mona.answer(id, 'decline').expect(404);
      await ali.restore(folder.id).expect(200);
      await mona.answer(id, 'accept').expect(404);
      expect((await listInvitations(mona)).items).toEqual([]);
    });

    it('cannot be answered while the owner is suspended', async () => {
      const { id } = await ali.offer(file.id, mona);
      await ali.suspend();

      await mona.answer(id, 'accept').expect(404);
      await mona.answer(id, 'decline').expect(404);
      expect((await listInvitations(mona)).items).toEqual([]);
    });

    it('ends when the recipient loses the editor role', async () => {
      const { id } = await ali.offer(file.id, mona);
      await ali.removeGrant(file.id, mona.userId).expect(200);

      await mona.answer(id, 'accept').expect(404);
      await ali.offer(file.id, omar);
    });

    it('ends when the item gets another owner', async () => {
      const { id } = await ali.offer(file.id, mona);
      await ali.transferTo(omar).expect(204);

      await mona.answer(id, 'accept').expect(404);
      expect((await listInvitations(ali, '?direction=sent')).items).toEqual([]);
      await omar.offer(file.id, mona);
    });
  });

  it('lists invitations in pages, with the same number of queries', async () => {
    const other = await ali.createFolder('Other');
    const first = await ali.offer(folder.id, mona);
    const queriesForOne = await countQueries(() => listInvitations(mona));
    const second = await ali.offer(other.id, mona);
    const third = await ali.offer(file.id, mona);
    const queriesForThree = await countQueries(() => listInvitations(mona));

    const page = await listInvitations(mona, '?limit=2');
    const nextPage = await listInvitations(
      mona,
      `?limit=2&cursor=${page.nextCursor ?? ''}`,
    );
    const sent = await listInvitations(ali, '?direction=sent');

    expect(page.items.map(({ id }) => id)).toEqual([third.id, second.id]);
    expect(nextPage.items.map(({ id }) => id)).toEqual([first.id]);
    expect(nextPage.nextCursor).toBeNull();
    expect(sent.items).toHaveLength(3);
    expect((await listInvitations(ali)).items).toEqual([]);
    expect(queriesForThree).toBe(queriesForOne);
  });
});
