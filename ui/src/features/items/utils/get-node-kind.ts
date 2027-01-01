import type { NodeView } from '@filegrove/sdk';
import type { NodeKind } from '../types.js';

const EXTENSIONS: [kind: NodeKind, extensions: string][] = [
  ['text', 'txt md log rtf'],
  ['pdf', 'pdf'],
  ['document', 'doc docx odt pages'],
  ['spreadsheet', 'xls xlsx ods csv tsv numbers'],
  ['presentation', 'ppt pptx odp key'],
  ['image', 'jpg jpeg png gif webp svg heic avif bmp tif tiff'],
  ['design', 'fig sketch xd psd ai indd eps'],
  ['video', 'mp4 mov avi mkv webm m4v'],
  ['audio', 'mp3 wav m4a aac flac ogg'],
  ['archive', 'zip rar 7z tar gz bz2'],
  ['code', 'js ts jsx tsx py java go rs php rb c cpp cs swift kt html css sh'],
  ['data', 'json xml yaml yml sql db sqlite parquet'],
  ['font', 'ttf otf woff woff2'],
  ['app', 'exe msi dmg pkg apk ipa deb appimage'],
  ['ebook', 'epub mobi azw3'],
  ['email', 'eml msg'],
  ['calendar', 'ics vcf'],
  ['model', 'stl obj step stp dwg dxf glb gltf 3mf'],
];

/** For names that do not say their kind. */
const MIME_TYPES: [pattern: RegExp, kind: NodeKind][] = [
  [/^image\//, 'image'],
  [/^video\//, 'video'],
  [/^audio\//, 'audio'],
  [/\/pdf$/, 'pdf'],
  [/spreadsheet|ms-excel/, 'spreadsheet'],
  [/presentation|ms-powerpoint/, 'presentation'],
  [/document|msword/, 'document'],
  [/^text\//, 'text'],
  [/zip|compressed|x-tar/, 'archive'],
];

export function getNodeKind({
  mimeType,
  name,
  type,
}: Pick<NodeView, 'mimeType' | 'name' | 'type'>): NodeKind {
  if (type === 'folder') {
    return 'folder';
  }

  return getKindByName(name) ?? getKindByMimeType(mimeType) ?? 'other';
}

function getKindByName(name: string): NodeKind | undefined {
  const extension = name.slice(name.lastIndexOf('.') + 1).toLowerCase();
  const match = EXTENSIONS.find(([, extensions]) =>
    extensions.split(' ').includes(extension),
  );

  return name.includes('.') ? match?.[0] : undefined;
}

function getKindByMimeType(mimeType: string | null): NodeKind | undefined {
  return MIME_TYPES.find(([pattern]) => pattern.test(mimeType ?? ''))?.[1];
}
