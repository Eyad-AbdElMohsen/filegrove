import { randomUUID } from 'node:crypto';
import { beforeAll, beforeEach, describe, expect, it } from 'vitest';
import type { AppUser } from '../../src/server.js';
import {
  DriveClient,
  FilegroveClient,
  VisitorClient,
} from '../../src/server.js';

const MEBIBYTE = 1024 ** 2;

const API_URL = process.env.FILEGROVE_URL ?? 'http://localhost:3000';

/**
 * Needs core: `docker compose up --build --wait api` in the folder `core`.
 * Nothing here is cleaned up, so every test uses new users.
 */
describe('The SDK with a real core', () => {
  let filegrove: FilegroveClient;
  let ali: AppUser;
  let mona: AppUser;
  let drive: DriveClient;

  beforeAll(() => {
    filegrove = new FilegroveClient({
      url: API_URL,
      apiKey:
        process.env.FILEGROVE_API_KEY ??
        'local-only-api-key-never-use-in-production',
    });
  });

  beforeEach(() => {
    ali = { id: `team/${randomUUID()}`, name: 'Ali' };
    mona = { id: randomUUID(), name: 'Mona' };
    drive = filegrove.asUser(ali);
  });

  async function download(nodeId: string): Promise<string> {
    const { url } = await drive.files.getUrl(nodeId);

    return (await fetch(url)).text();
  }

  it('creates the user on their first call', async () => {
    const folder = await drive.folders.create({ name: 'Website' });

    expect(await drive.nodes.get(folder.id)).toMatchObject({
      ownerId: ali.id,
      ownerName: 'Ali',
      ancestors: [],
    });
    await expect(
      filegrove.asUser(mona.id).folders.create({ name: 'A' }),
    ).rejects.toMatchObject({ code: 'USER_NOT_FOUND', status: 404 });
  });

  it('uploads in parts, downloads and replaces the content', async () => {
    const parts = ['a'.repeat(17 * MEBIBYTE), 'end'];
    const file = await drive.files.upload(new Blob(parts), { name: 'big.txt' });

    expect(file.sizeBytes).toBe(17 * MEBIBYTE + 3);
    expect(await download(file.id)).toBe(parts.join(''));

    const replaced = await drive.files.replaceContent(
      file.id,
      Buffer.from('new'),
      { contentId: file.contentId ?? '' },
    );

    expect(replaced.id).toBe(file.id);
    expect(await download(file.id)).toBe('new');
    await expect(
      drive.files.replaceContent(file.id, Buffer.from('late'), {
        contentId: file.contentId ?? '',
      }),
    ).rejects.toMatchObject({ code: 'CHANGED_MEANWHILE' });
  });

  it('uploads an empty file', async () => {
    const file = await drive.files.upload(new Blob([]), { name: 'empty.txt' });

    expect(await download(file.id)).toBe('');
  });

  it('pauses an upload, goes on, and frees the space of another', async () => {
    const controller = new AbortController();
    const upload = drive.files.createUpload(
      new Blob(['a'.repeat(17 * MEBIBYTE)]),
      { name: 'a.txt' },
    );
    await expect(
      upload.run({
        signal: controller.signal,
        onProgress: () => {
          controller.abort();
        },
      }),
    ).rejects.toMatchObject({ name: 'AbortError' });
    expect((await drive.storage.getUsage()).reservedBytes).toBeGreaterThan(0);

    const file = await upload.run();
    expect(file.sizeBytes).toBe(17 * MEBIBYTE);

    const unwanted = drive.files.createUpload(new Blob(['b']), { name: 'b' });
    const stopped = new AbortController();
    const work = unwanted.run({
      signal: stopped.signal,
      onProgress: () => {
        stopped.abort();
      },
    });
    await expect(work).rejects.toMatchObject({ name: 'AbortError' });
    const [open] = (await drive.uploads.list()).items;
    expect(open).toMatchObject({ id: unwanted.id, fileName: 'b' });
    await drive.uploads.cancel(open?.id ?? '');
    expect((await drive.storage.getUsage()).reservedBytes).toBe(0);
  });

  it('shares with someone, and stops', async () => {
    const folder = await drive.folders.create({ name: 'Website' });
    const file = await drive.files.upload(new Blob(['a']), {
      name: 'a.txt',
      parentId: folder.id,
    });
    await filegrove.users.save(mona);
    const monasDrive = filegrove.asUser(mona.id);

    await drive.nodes.share(folder.id, { userId: mona.id, role: 'editor' });

    expect(
      await monasDrive.files.find(file.id, { inside: folder.id }),
    ).toMatchObject({ id: file.id, role: 'editor' });
    const { items } = await drive.nodes.listMembers(folder.id);
    expect(items.map(({ userId }) => userId).sort()).toEqual(
      [ali.id, mona.id].sort(),
    );

    await drive.nodes.unshare(folder.id, { userId: mona.id });
    await drive.nodes.unshare(folder.id, { userId: mona.id });

    expect(await monasDrive.nodes.find(file.id)).toBeNull();
    expect(await monasDrive.nodes.getMany([file.id])).toEqual([]);
  });

  it('works with folders, sections, search and trash', async () => {
    const folder = await drive.folders.create({ name: 'Website' });
    const first = await drive.folders.create({
      name: 'First',
      parentId: folder.id,
    });
    const second = await drive.folders.create({
      name: 'Second',
      parentId: folder.id,
    });

    const names: string[] = [];
    for await (const { name } of drive.nodes.iterate({
      parentId: folder.id,
      limit: 1,
    })) {
      names.push(name);
    }
    expect(names).toEqual(['First', 'Second']);

    await drive.nodes.rename(first.id, 'Renamed');
    expect((await drive.nodes.search('Renam')).items).toHaveLength(1);
    await drive.nodes.move(second.id, { to: first.id });
    expect((await drive.nodes.get(second.id)).parentId).toBe(first.id);
    await drive.nodes.move([first.id, second.id], { to: null });
    expect((await drive.nodes.list()).items).toHaveLength(3);

    await drive.nodes.trash(first.id);
    expect((await drive.nodes.list({ section: 'trash' })).items).toMatchObject([
      { id: first.id },
    ]);
    await drive.nodes.restore(first.id);
    await drive.nodes.trash([first.id, second.id]);
    await drive.nodes.delete([first.id, second.id]);
    expect(
      (await drive.nodes.getMany([first.id, folder.id])).map(({ id }) => id),
    ).toEqual([folder.id]);
  });

  it('packs files into a zip', async () => {
    const file = await drive.files.upload(new Blob(['a']), { name: 'a.txt' });

    const { url } = await drive.files.getZipUrl([file.id]);

    const bytes = new Uint8Array(await (await fetch(url)).arrayBuffer());
    expect(String.fromCharCode(...bytes.slice(0, 2))).toBe('PK');
  });

  it('makes links and offers a new owner', async () => {
    const folder = await drive.folders.create({ name: 'Website' });
    const file = await drive.files.upload(new Blob(['a']), {
      name: 'a.txt',
      parentId: folder.id,
    });

    const link = await drive.links.create(folder.id, { allowDownload: true });
    await drive.links.update(link.id, { password: 'open sesame' });
    expect((await drive.links.list(folder.id)).items).toMatchObject([
      { id: link.id, hasPassword: true },
    ]);
    const visitor = new VisitorClient({
      apiUrl: API_URL,
      link: { token: link.token },
    });
    await expect(visitor.open()).rejects.toMatchObject({
      code: 'PASSWORD_REQUIRED',
    });
    expect(await visitor.open({ password: 'open sesame' })).toMatchObject({
      node: { id: folder.id },
      allowDownload: true,
    });
    expect((await visitor.listFolder(folder.id)).items).toMatchObject([
      { id: file.id },
    ]);
    expect((await visitor.getUrl(file.id)).url).toContain('http');
    await drive.links.delete(link.id);
    await drive.links.setAccess(folder.id, 'viewer');
    expect(await drive.links.getAccess(folder.id)).toMatchObject({
      role: 'viewer',
    });
    const guest = new VisitorClient({
      apiUrl: API_URL,
      link: { nodeId: folder.id },
    });
    expect((await guest.open()).node.name).toBe('Website');
    expect((await guest.listFolder(folder.id)).items).toHaveLength(1);

    await filegrove.users.save(mona);
    await drive.invitations.send({ nodeId: folder.id, toUserId: mona.id });
    const monasDrive = filegrove.asUser(mona.id);
    const [invitation] = (await monasDrive.invitations.list()).items;
    expect(invitation).toMatchObject({ from: ali, to: mona });
    await monasDrive.invitations.accept(invitation?.id ?? '');
    expect((await drive.nodes.get(folder.id)).ownerId).toBe(mona.id);
  });

  it('manages users, and gives the files of one who leaves away', async () => {
    const file = await drive.files.upload(new Blob(['a']), { name: 'a.txt' });
    await filegrove.users.save([mona, { ...ali, storageLimitBytes: 500 }]);
    await filegrove.users.update(mona.id, { storageLimitBytes: 0 });

    const [first, second, ...others] = await filegrove.users.getMany([
      mona.id,
      'nobody',
      ali.id,
    ]);
    expect(first).toMatchObject({ id: mona.id, storageLimitBytes: 0 });
    expect(second).toMatchObject({ storage: { usedBytes: 1 } });
    expect(others).toEqual([]);

    // Mona has no space, so it fails after Ali is blocked. It can go on later.
    const leave = (): Promise<void> =>
      filegrove.users.offboard(ali.id, { giveFilesTo: mona.id });
    await expect(leave()).rejects.toMatchObject({ code: 'QUOTA_EXCEEDED' });
    await filegrove.users.update(mona.id, { storageLimitBytes: 10 });
    await leave();

    expect(await filegrove.asUser(mona.id).nodes.get(file.id)).toMatchObject({
      ownerId: mona.id,
    });
    await expect(drive.nodes.list()).rejects.toMatchObject({
      code: 'USER_SUSPENDED',
    });

    const actions: string[] = [];
    for await (const { action } of filegrove.iterateAuditEvents({
      nodeId: file.id,
    })) {
      actions.push(action);
    }
    expect(actions).toContain('fileUploaded');
  });

  it('sets how long the history stays', async () => {
    // Far more days than any event here has, so nothing is deleted.
    await filegrove.auditRetention.update({
      contentDays: 3650,
      accessDays: null,
    });

    expect(await filegrove.auditRetention.get()).toMatchObject({
      contentDays: 3650,
      accessDays: null,
    });
    const changed = await filegrove.auditRetention.update({
      contentDays: null,
    });
    expect(changed.contentDays).toBeNull();
  });

  it('has a page for links', async () => {
    const page = await fetch(`${API_URL}/shared`);
    const [script] = /shared\/[^"]+\.js/.exec(await page.text()) ?? [];

    expect(page.headers.get('Content-Security-Policy')).toContain(
      "default-src 'none'",
    );
    const response = await fetch(`${API_URL}/${script}`);
    expect(response.status).toBe(200);
    expect(response.headers.get('Content-Type')).toContain('javascript');
  });

  it('connects a browser through the route', async () => {
    const handler = filegrove.handler({
      getUser: () => ali,
      searchUsers: () => [mona],
    });
    const session = await handler(
      new Request('http://app/api/filegrove', {
        method: 'POST',
        headers: { 'X-Filegrove': '1' },
      }),
    );
    const found = await handler(
      new Request('http://app/api/filegrove/users?query=m', {
        headers: { 'X-Filegrove': '1' },
      }),
    );
    expect(await found.json()).toEqual({
      userId: ali.id,
      users: [mona],
    });

    const browserDrive = new DriveClient({
      getSession: async () =>
        (await session.json()) as Awaited<
          ReturnType<DriveClient['getSession']>
        >,
    });
    const folder = await browserDrive.folders.create({ name: 'Website' });
    await browserDrive.nodes.share(folder.id, {
      userId: mona.id,
      role: 'viewer',
    });
    const me = await browserDrive.fetch('/v1/me');
    expect(await me.json()).toMatchObject({ id: ali.id });
  });
});
