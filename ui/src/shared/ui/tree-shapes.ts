/** A tree in the picture of Filegrove. */
export type Tree = {
  depth: 'back' | 'middle' | 'front';
  shape: 'oak' | 'pine' | 'poplar';
  size: number;
  x: number;
  y: number;
};

/** Each stands on 0,0. The light comes from the left, so the right has shade. */
export const TREE_SHAPES: Record<
  Tree['shape'],
  { crown: string; shade: string; trunk: string }
> = {
  oak: {
    crown:
      'M-25-28C-36-32-35-48-23-51C-23-66-6-73 3-65C13-71 27-62 25-50C35-46 34-31 25-28C18-19 6-19 0-23C-8-18-19-20-25-28Z',
    shade:
      'M12-68C22-68 27-60 25-50C35-46 34-31 25-28C18-19 6-19 0-23C14-26 18-36 13-44C22-50 20-62 12-68Z',
    trunk: 'M-3 2C-2-9-3-18-7-27L-4-29L1-22L6-30L8-28C3-18 3-9 4 2Z',
  },
  pine: {
    crown:
      'M0-84C3-74 7-66 12-60H6C9-51 14-43 19-37H11C14-28 19-20 25-13H-25C-19-20-14-28-11-37H-19C-14-43-9-51-6-60H-12C-7-66-3-74 0-84Z',
    shade:
      'M0-84C3-74 7-66 12-60H6C9-51 14-43 19-37H11C14-28 19-20 25-13H5C7-38 4-62 0-84Z',
    trunk: 'M-2.5 2V-14H2.5V2Z',
  },
  poplar: {
    crown:
      'M1-96C9-84 14-64 13-44C12-26 8-14 0-12C-8-14-13-27-13-44C-13-63-7-84 1-96Z',
    shade: 'M1-96C9-84 14-64 13-44C12-26 8-14 0-12C6-34 7-66 1-96Z',
    trunk: 'M-2 2V-18H2V2Z',
  },
};
