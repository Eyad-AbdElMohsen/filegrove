/** A tree in the picture of Filegrove. */
export interface Tree {
  depth: 'back' | 'middle' | 'front';
  shape: 'oak' | 'pine' | 'poplar';
  size: number;
  x: number;
  y: number;
}
