import type { NodeKind } from '../items/index.js';
import type { KindFilter, SortField } from '../../shared/types.js';

/** In the order of the menu. */
export const SORT_FIELDS = [
  'name',
  'updatedAt',
  'size',
  'kind',
  'owner',
] as const satisfies SortField[];

/** What each choice shows. Whatever none of them names is one of the others. */
export const KINDS_OF_FILTER: Record<
  Exclude<KindFilter, 'all' | 'others'>,
  NodeKind[]
> = {
  folders: ['folder'],
  images: ['image', 'design'],
  documents: ['document', 'text', 'ebook'],
  pdfs: ['pdf'],
  spreadsheets: ['spreadsheet'],
  presentations: ['presentation'],
  videos: ['video'],
  audio: ['audio'],
  archives: ['archive'],
};

/** In the order of the menu. */
export const KIND_FILTERS = [
  'all',
  'folders',
  'images',
  'documents',
  'pdfs',
  'spreadsheets',
  'presentations',
  'videos',
  'audio',
  'archives',
  'others',
] as const satisfies KindFilter[];
