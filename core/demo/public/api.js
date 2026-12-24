/**
 * Everything the page asks from Filegrove. The page does one thing at a time
 * and nobody signs out in the middle, so one session is enough here. For your
 * app, take the client in docs/filegrove-for-ai.md, which belongs to one user.
 */

const ZIP_CHECK_MILLISECONDS = 1000;

let session = { userName: '', token: '', apiUrl: '' };

/** Asks the backend of the app for a token, because the browser has no key. */
export async function signIn(userName) {
  const response = await fetch(`/token/${userName}`, { method: 'POST' });

  if (!response.ok) {
    throw new Error('Could not sign in. Is Filegrove running?');
  }

  session = { userName, ...(await response.json()) };
}

export async function call(method, path, body) {
  let response = await send(method, path, body);

  // Tokens last 15 minutes.
  if (response.status === 401) {
    await signIn(session.userName);
    response = await send(method, path, body);
  }

  const answer = response.status === 204 ? null : await response.json();

  if (!response.ok) {
    throw new Error(answer.error.message);
  }

  return answer;
}

function send(method, path, body) {
  return fetch(`${session.apiUrl}/v1${path}`, {
    method,
    headers: {
      Authorization: `Bearer ${session.token}`,
      ...(body && { 'Content-Type': 'application/json' }),
    },
    body: body && JSON.stringify(body),
  });
}

/** Sends the parts one by one, straight to storage. */
export async function uploadFile(file, parentId, showProgress) {
  const upload = await call('POST', '/uploads', {
    fileName: file.name,
    sizeBytes: file.size,
    mimeType: file.type || 'application/octet-stream',
    parentId,
  });

  try {
    await sendParts(upload, file, showProgress);

    return await call('POST', `/uploads/${upload.id}/complete`);
  } catch (error) {
    // Otherwise the upload holds its space for 7 days.
    await call('DELETE', `/uploads/${upload.id}`).catch(() => undefined);

    throw error;
  }
}

async function sendParts(upload, file, showProgress) {
  const urls = new Map(upload.parts.map((part) => [part.partNumber, part.url]));

  for (let partNumber = 1; partNumber <= upload.partCount; partNumber += 1) {
    const start = (partNumber - 1) * upload.partSizeBytes;
    const part = file.slice(start, start + upload.partSizeBytes);

    if (!urls.has(partNumber)) {
      await addNextUrls(upload, partNumber, urls);
    }

    let isStored = await sendPart(urls.get(partNumber), part);

    // On a slow connection, the URL may have expired after an hour.
    if (!isStored) {
      await addNextUrls(upload, partNumber, urls);
      isStored = await sendPart(urls.get(partNumber), part);
    }

    if (!isStored) {
      throw new Error(`Storage refused a part of ${file.name}`);
    }

    showProgress(Math.round((partNumber / upload.partCount) * 100));
  }
}

async function sendPart(url, part) {
  const response = await fetch(url, { method: 'PUT', body: part });

  return response.ok;
}

/** Large files have more parts than the first answer holds. */
async function addNextUrls(upload, firstPartNumber, urls) {
  const count = Math.min(100, upload.partCount - firstPartNumber + 1);
  const partNumbers = Array.from(
    { length: count },
    (_, index) => firstPartNumber + index,
  );
  const { parts } = await call('POST', `/uploads/${upload.id}/parts`, {
    partNumbers,
  });

  for (const { partNumber, url } of parts) {
    urls.set(partNumber, url);
  }
}

/** Returns a URL for a file, or for a zip once it is ready. */
export async function createDownloadUrl({ id, type }) {
  if (type === 'file') {
    return (await call('GET', `/nodes/${id}/download`)).url;
  }

  let download = await call('POST', '/downloads', { nodeIds: [id] });

  while (download.status === 'pending') {
    await new Promise((resolve) => {
      setTimeout(resolve, ZIP_CHECK_MILLISECONDS);
    });
    download = await call('GET', `/downloads/${download.id}`);
  }

  if (download.status === 'failed') {
    throw new Error('The zip could not be built. Try again.');
  }

  return download.url;
}
