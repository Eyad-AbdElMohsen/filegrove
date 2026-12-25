export interface NodeMove {
  /** Null is the top of the user's own drive. */
  destinationId: string | null;
  nodeIds: string[];
}
