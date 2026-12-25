import type { INestApplication } from '@nestjs/common';
import type { App } from 'supertest/types.js';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import type { NodePageResponseDto } from '../../src/modules/files/nodes/dtos/node-page-response.dto.js';
import type { NodeResponseDto } from '../../src/modules/files/nodes/dtos/node-response.dto.js';
import { countQueries } from '../utilities/count-queries.utility.js';
import { createFilesClient } from '../utilities/create-files-client.utility.js';
import { createTestApplication } from '../utilities/create-test-application.utility.js';
import type { FilesClient } from '../utilities/files-client.utility.js';

/** Ali owns most items, and Mona searches in what he shares. */
describe('Search', () => {
  let app: INestApplication<App>;
  let ali: FilesClient;
  let mona: FilesClient;
  let folder: NodeResponseDto;
  let inside: NodeResponseDto;

  beforeAll(async () => {
    app = await createTestApplication();
  });

  afterAll(async () => {
    await app.close();
  });

  beforeEach(async () => {
    [ali, mona] = await Promise.all([
      createFilesClient(app),
      createFilesClient(app),
    ]);
    folder = await ali.createFolder('Folder');
    inside = await ali.createFolder('Report inside', folder.id);
    await ali.createFolder('Report outside');
  });

  it('finds any part of a name, in any case', async () => {
    expect(await ali.search('REPORT')).toEqual([
      'Report inside',
      'Report outside',
    ]);
    expect(await ali.search('ort ins')).toEqual(['Report inside']);
    expect(await ali.search('missing')).toEqual([]);
  });

  it('finds names in another script, and short text', async () => {
    // Arabic for "report" and "the sales". It has no Latin letters and no case.
    const report = '\u062A\u0642\u0631\u064A\u0631';
    const sales = '\u0627\u0644\u0645\u0628\u064A\u0639\u0627\u062A';
    const name = `${report} ${sales}`;
    await ali.createFolder(name);

    expect(await ali.search(sales)).toEqual([name]);
    expect(await ali.search(report.slice(0, 2))).toEqual([name]);
  });

  it('takes %, _ and backslash as normal text', async () => {
    await ali.createFolder('100% done');
    await ali.createFolder('snake_case');
    await ali.createFolder('notes.txt');

    expect(await ali.search('%')).toEqual(['100% done']);
    expect(await ali.search('_')).toEqual(['snake_case']);
    expect(await ali.search('.')).toEqual(['notes.txt']);
    expect(await ali.search('/')).toEqual([]);
  });

  it('leaves out everything in trash', async () => {
    await ali.trash(folder.id).expect(200);

    expect(await ali.search('report')).toEqual(['Report outside']);
  });

  it('finds only what is shared, and what is inside it', async () => {
    expect(await mona.search('report')).toEqual([]);

    await ali.setGrant(folder.id, mona.externalId, 'viewer').expect(200);
    expect(await mona.search('report')).toEqual(['Report inside']);

    await ali.removeGrant(folder.id, mona.externalId).expect(200);
    expect(await mona.search('report')).toEqual([]);
  });

  it('hides the folder above from users who cannot see it', async () => {
    await ali.setGrant(inside.id, mona.externalId, 'viewer').expect(200);

    const response = await mona.get('/search?name=report').expect(200);

    expect((response.body as NodePageResponseDto).items).toMatchObject([
      { id: inside.id, parentId: null },
    ]);
  });

  it('finds own items in the folders of others', async () => {
    await ali.setGrant(folder.id, mona.externalId, 'editor').expect(200);
    await mona.createFolder('Report by Mona', folder.id);
    await ali.removeGrant(folder.id, mona.externalId).expect(200);

    expect(await mona.search('report')).toEqual(['Report by Mona']);
    expect(await ali.search('by mona')).toEqual(['Report by Mona']);
  });

  it('leaves out items that are open only by link', async () => {
    await ali.setLinkAccess(folder.id, 'viewer').expect(200);

    await mona.get(`/nodes/${inside.id}`).expect(200);
    expect(await mona.search('report')).toEqual([]);
  });

  it('returns pages, with the same number of queries', async () => {
    await ali.setGrant(folder.id, mona.externalId, 'editor').expect(200);
    await mona.createFolder('Report inside');

    const queriesForOne = await countQueries(() => mona.search('folder'));
    const queriesForMany = await countQueries(() => mona.search('report'));
    const first = await mona.get('/search?name=report&limit=1').expect(200);
    const firstPage = first.body as NodePageResponseDto;
    const second = await mona
      .get(`/search?name=report&limit=1&cursor=${firstPage.nextCursor ?? ''}`)
      .expect(200);
    const secondPage = second.body as NodePageResponseDto;

    expect(queriesForMany - queriesForOne).toBeLessThanOrEqual(1);
    expect(firstPage.items[0]?.name).toBe('Report inside');
    expect(secondPage.items[0]?.name).toBe('Report inside');
    expect(secondPage.items[0]?.id).not.toBe(firstPage.items[0]?.id);
    expect(secondPage.nextCursor).toBeNull();
  });

  it.each(['', '?name=', '?name=a&cursor=x'])(
    'refuses /search%s',
    async (query) => {
      await ali.get(`/search${query}`).expect(400);
    },
  );
});
