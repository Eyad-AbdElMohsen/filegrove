export const NODE_NAME_MAX_LENGTH = 255;

/** The drive root holds depth 1. The limit keeps recursive queries cheap. */
export const MAX_FOLDER_DEPTH = 31;

/** A file may sit inside the deepest folder. */
export const MAX_FILE_DEPTH = MAX_FOLDER_DEPTH + 1;

export const MAX_NODES_PER_REQUEST = 1000;
