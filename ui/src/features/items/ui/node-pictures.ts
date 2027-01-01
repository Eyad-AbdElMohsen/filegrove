import type { NodeKind } from '../types.js';

/** The paths of a picture of 24 by 24, from the back to the front. */
export type NodePicture = {
  shade?: string;
  body: string;
  detail?: string;
};

const SHEET =
  'M5 3.5A1.5 1.5 0 0 1 6.5 2H14l5.5 5.5v13A1.5 1.5 0 0 1 18 22H6.5A1.5 1.5 0 0 1 5 20.5Z';
const FOLD = 'M14 2l5.5 5.5H15a1 1 0 0 1-1-1Z';

/** Each kind has an outline of its own, so the colour is never the only sign. */
export const NODE_PICTURES: Record<NodeKind, NodePicture> = {
  folder: {
    shade:
      'M2 6a2 2 0 0 1 2-2h4.6a2 2 0 0 1 1.4.6L11.4 6H19a2 2 0 0 1 2 2v9H2Z',
    body: 'M3.8 9.5A1.5 1.5 0 0 1 5.3 8.4H22a1 1 0 0 1 1 1.3l-2.4 9.2A1.5 1.5 0 0 1 19.1 20H3.5A1.5 1.5 0 0 1 2 18.5V16Z',
  },
  image: {
    body: 'M2 5.5A1.5 1.5 0 0 1 3.5 4h17A1.5 1.5 0 0 1 22 5.5v13a1.5 1.5 0 0 1-1.5 1.5h-17A1.5 1.5 0 0 1 2 18.5Z',
    detail:
      'M7.5 7a1.9 1.9 0 1 1 0 3.8 1.9 1.9 0 0 1 0-3.8ZM4 18l4-4.5 2.5 2.300L15 10l5 6.5V18Z',
  },
  video: {
    body: 'M2 5.5A1.5 1.5 0 0 1 3.5 4h17A1.5 1.5 0 0 1 22 5.5v13a1.5 1.5 0 0 1-1.5 1.5h-17A1.5 1.5 0 0 1 2 18.5Z',
    detail:
      'M10 8.5v7l5.5-3.5ZM4 6h1.8v2H4ZM4 11h1.8v2H4ZM4 16h1.8v2H4ZM18.2 6H20v2h-1.8ZM18.2 11H20v2h-1.8ZM18.2 16H20v2h-1.8Z',
  },
  audio: {
    body: 'M12 2a10 10 0 1 1 0 20 10 10 0 0 1 0-20Z',
    detail:
      'M12 8a4 4 0 1 1 0 8 4 4 0 0 1 0-8ZM12 10.8a1.2 1.2 0 1 0 0 2.4 1.2 1.2 0 0 0 0-2.4Z',
  },
  document: {
    body: SHEET,
    shade: FOLD,
    detail: 'M8 11h8.5v1.5H8ZM8 14h8.5v1.5H8ZM8 17h5v1.5H8Z',
  },
  archive: {
    shade: 'M3.5 8h17v11a1.5 1.5 0 0 1-1.5 1.5H5A1.5 1.5 0 0 1 3.5 19Z',
    body: 'M2 5a1 1 0 0 1 1-1h18a1 1 0 0 1 1 1v3.5a1 1 0 0 1-1 1H3a1 1 0 0 1-1-1Z',
    detail: 'M9 12h6v2H9Z',
  },
  other: { body: SHEET, shade: FOLD },
};
