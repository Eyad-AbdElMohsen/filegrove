import { call, createDownloadUrl, signIn, uploadFile } from './api.js';

const SECTIONS = [
  ['recent', 'Recent'],
  ['myFiles', 'My files'],
  ['sharedWithMe', 'Shared with me'],
  ['starred', 'Starred'],
  ['trash', 'Trash'],
  ['storage', 'Storage'],
];

const elements = Object.fromEntries(
  [...document.querySelectorAll('[id]')].map((element) => [
    element.id,
    element,
  ]),
);

/** `folders` is the way from the section to the folder on screen. */
const view = { section: 'myFiles', folders: [], nextCursor: null };

function getCurrentFolder() {
  return view.folders.at(-1);
}

function formatSize(sizeBytes) {
  return sizeBytes < 1024 ** 2
    ? `${Math.ceil(sizeBytes / 1024)} KB`
    : `${(sizeBytes / 1024 ** 2).toFixed(1)} MB`;
}

function createButton(label, action) {
  const button = document.createElement('button');
  button.type = 'button';
  button.textContent = label;
  button.addEventListener('click', () => run(action));

  return button;
}

/**
 * Runs one action at a time and shows its error. Nobody can switch the user in
 * the middle, so an answer never lands on the page of someone else.
 */
async function run(action) {
  elements.message.textContent = '';
  document.body.inert = true;

  try {
    await action();
  } catch (error) {
    elements.message.textContent = error.message;
  } finally {
    document.body.inert = false;
  }
}

async function loadPage(cursor) {
  const folder = getCurrentFolder();
  const query = new URLSearchParams(cursor ? { cursor } : {});

  if (folder) {
    return call('GET', `/nodes/${folder.id}/children?${query}`);
  }

  if (view.section === 'storage') {
    const page = await call('GET', `/storage/files?${query}`);

    return { ...page, items: page.items.map(({ file }) => file) };
  }

  query.set('section', view.section);

  return call('GET', `/nodes?${query}`);
}

async function show() {
  const folder = getCurrentFolder();
  const isEditable = Boolean(folder) || view.section === 'myFiles';
  const [, sectionLabel] = SECTIONS.find(([id]) => id === view.section);

  elements.title.textContent = folder ? folder.name : sectionLabel;
  elements.up.hidden = !folder;
  elements['new-folder'].hidden = !isEditable;
  elements.files.parentElement.hidden = !isEditable;
  elements.sections.replaceChildren(...SECTIONS.map(createSectionButton));
  elements.items.replaceChildren();
  await showMore(null);

  if (elements.items.childElementCount === 0) {
    elements.items.append(createEmptyRow());
  }

  if (view.section === 'storage' && !folder) {
    const { usedBytes, limitBytes } = await call('GET', '/storage/usage');
    elements.title.textContent = `${formatSize(usedBytes)} of ${formatSize(limitBytes)} used`;
  }
}

async function showMore(cursor) {
  const { items, nextCursor } = await loadPage(cursor);

  view.nextCursor = nextCursor;
  elements.items.append(...items.map(createRow));
  elements.more.hidden = !nextCursor;
}

function createEmptyRow() {
  const row = document.createElement('li');
  row.textContent = 'Nothing here yet.';

  return row;
}

function createSectionButton([id, label]) {
  const button = createButton(label, () => {
    view.section = id;
    view.folders = [];

    return show();
  });

  if (id === view.section) {
    button.setAttribute('aria-current', 'page');
  }

  return button;
}

function createRow(node) {
  const row = document.createElement('li');
  const name = document.createElement('span');
  name.className = 'name';
  name.textContent =
    node.type === 'folder'
      ? `📁 ${node.name}`
      : `📄 ${node.name} (${formatSize(node.sizeBytes)})`;
  row.append(name, ...createActions(node));

  return row;
}

function createActions(node) {
  if (view.section === 'trash') {
    return [createButton('Restore', () => change('restore', node))];
  }

  const actions = [
    createButton('Download', () => download(node)),
    createButton('Share', () => share(node)),
    view.section === 'starred' && !getCurrentFolder()
      ? createButton('Remove star', () => setStar('DELETE', node))
      : createButton('Star', () => setStar('PUT', node)),
    createButton('Move to trash', () => change('trash', node)),
  ];

  if (node.type === 'folder') {
    actions.unshift(
      createButton('Open', () => {
        view.folders.push(node);

        return show();
      }),
    );
  }

  return actions;
}

async function change(action, node) {
  await call('POST', `/nodes/${action}`, { nodeIds: [node.id] });
  await show();
}

async function setStar(method, node) {
  await call(method, `/nodes/${node.id}/star`);
  await show();
  elements.message.textContent =
    method === 'PUT' ? `${node.name} is starred.` : '';
}

async function share(node) {
  const otherUser = elements.user.value === 'eyad' ? 'ali' : 'eyad';

  await call('PUT', `/nodes/${node.id}/grants/${otherUser}`, {
    role: 'viewer',
  });
  elements.message.textContent = `${otherUser} can now see ${node.name}. Switch the user to check.`;
}

async function download(node) {
  elements.message.textContent = 'Preparing the download…';
  const url = await createDownloadUrl(node);
  elements.message.textContent = '';
  location.assign(url);
}

async function createFolder() {
  const name = prompt('Name of the folder');

  if (name) {
    await call('POST', '/folders', { name, parentId: getCurrentFolder()?.id });
    await show();
  }
}

async function uploadFiles() {
  const files = [...elements.files.files];
  const parentId = getCurrentFolder()?.id;
  elements.files.value = '';

  for (const file of files) {
    await uploadFile(file, parentId, (percent) => {
      elements.message.textContent = `${file.name}: ${percent}%`;
    });
  }

  await show();
}

async function switchUser() {
  await signIn(elements.user.value);
  view.section = 'myFiles';
  view.folders = [];
  await show();
}

elements.up.addEventListener('click', () =>
  run(() => {
    view.folders.pop();

    return show();
  }),
);
elements['new-folder'].addEventListener('click', () => run(createFolder));
elements.files.addEventListener('change', () => run(uploadFiles));
elements.more.addEventListener('click', () =>
  run(() => showMore(view.nextCursor)),
);
elements.user.addEventListener('change', () => run(switchUser));

await run(async () => {
  // Both must exist before one can share with the other.
  await signIn('ali');
  await switchUser();
});
