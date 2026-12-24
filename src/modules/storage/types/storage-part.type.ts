export interface PartToSign {
  partNumber: number;
  /** Storage refuses a body of any other size. */
  sizeBytes: number;
}

export interface SignedPart extends PartToSign {
  /** Accepts one PUT request with the bytes of the part. */
  url: string;
}

export interface StoredPart {
  partNumber: number;
  sizeBytes: number;
  etag: string;
}
