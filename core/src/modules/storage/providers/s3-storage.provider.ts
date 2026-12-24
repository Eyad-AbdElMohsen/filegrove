import { Readable } from 'node:stream';
import {
  AbortMultipartUploadCommand,
  CompleteMultipartUploadCommand,
  CreateMultipartUploadCommand,
  DeleteObjectCommand,
  GetObjectCommand,
  HeadObjectCommand,
  ListPartsCommand,
  NoSuchUpload,
  NotFound,
  S3Client,
  UploadPartCommand,
} from '@aws-sdk/client-s3';
import type { Part } from '@aws-sdk/client-s3';
import { Upload } from '@aws-sdk/lib-storage';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';
import { Injectable } from '@nestjs/common';
import type { OnApplicationShutdown } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { KEEP_NO_COPY } from '../../../common/constants/http-cache.constant.js';
import { createStorageClientOptions } from '../../../config/storage/storage.config.js';
import type { EnvironmentConfig } from '../../../config/environment/environment.config.js';
import type { DownloadHeaders } from '../types/download-headers.type.js';
import type {
  PartToSign,
  SignedPart,
  StoredPart,
} from '../types/storage-part.type.js';
import type { StorageUpload } from '../types/storage-upload.type.js';
import { StorageProvider } from './storage.provider.js';

/** S3 allows 10,000 parts. A few stay free, because the size is a guess. */
const MAX_PARTS_PER_STREAM = 9000;

const MIN_STREAM_PART_SIZE_BYTES = 8 * 1024 ** 2;

/** Works with Amazon S3 and with servers that speak its API. */
@Injectable()
export class S3StorageProvider
  extends StorageProvider
  implements OnApplicationShutdown
{
  private readonly bucket: string;

  private readonly client: S3Client;

  /** Only signs URLs, for the address that clients reach storage at. */
  private readonly signingClient: S3Client;

  constructor(config: ConfigService<EnvironmentConfig, true>) {
    super();

    const endpoint = config.get('STORAGE_ENDPOINT', { infer: true });
    const publicEndpoint = config.get('STORAGE_PUBLIC_ENDPOINT', {
      infer: true,
    });

    this.bucket = config.get('STORAGE_BUCKET', { infer: true });
    this.client = new S3Client(createStorageClientOptions(config, endpoint));
    this.signingClient = new S3Client(
      createStorageClientOptions(config, publicEndpoint ?? endpoint),
    );
  }

  onApplicationShutdown(): void {
    this.client.destroy();
    this.signingClient.destroy();
  }

  async startUpload(key: string): Promise<StorageUpload> {
    const { UploadId: uploadId } = await this.client.send(
      new CreateMultipartUploadCommand({ Bucket: this.bucket, Key: key }),
    );

    if (!uploadId) {
      throw new Error('Storage returned no upload id');
    }

    return { key, uploadId };
  }

  signParts(
    upload: StorageUpload,
    parts: PartToSign[],
    expiresInSeconds: number,
  ): Promise<SignedPart[]> {
    // Signing happens in memory and sends no request.
    return Promise.all(
      parts.map(async ({ partNumber, sizeBytes }) => ({
        partNumber,
        sizeBytes,
        url: await getSignedUrl(
          this.signingClient,
          new UploadPartCommand({
            ...this.toRequest(upload),
            PartNumber: partNumber,
            ContentLength: sizeBytes,
          }),
          {
            expiresIn: expiresInSeconds,
            signableHeaders: new Set(['host', 'content-length']),
          },
        ),
      })),
    );
  }

  async listParts(upload: StorageUpload): Promise<StoredPart[]> {
    // One page holds 1,000 parts, which is the most an upload has.
    const { Parts: parts = [] } = await this.client.send(
      new ListPartsCommand(this.toRequest(upload)),
    );

    return parts.map((part) => this.toStoredPart(part));
  }

  async completeUpload(
    upload: StorageUpload,
    parts: StoredPart[],
  ): Promise<void> {
    await this.client.send(
      new CompleteMultipartUploadCommand({
        ...this.toRequest(upload),
        MultipartUpload: {
          Parts: parts.map(({ partNumber, etag }) => ({
            PartNumber: partNumber,
            ETag: etag,
          })),
        },
      }),
    );
  }

  async abortUpload(upload: StorageUpload): Promise<void> {
    try {
      await this.client.send(
        new AbortMultipartUploadCommand(this.toRequest(upload)),
      );
    } catch (error) {
      if (!(error instanceof NoSuchUpload)) {
        throw error;
      }
    }
  }

  signDownload(
    key: string,
    { contentType, contentDisposition }: DownloadHeaders,
    expiresInSeconds: number,
  ): Promise<string> {
    return getSignedUrl(
      this.signingClient,
      new GetObjectCommand({
        Bucket: this.bucket,
        Key: key,
        ResponseCacheControl: KEEP_NO_COPY,
        ResponseContentType: contentType,
        ResponseContentDisposition: contentDisposition,
      }),
      { expiresIn: expiresInSeconds },
    );
  }

  async readObject(key: string): Promise<Readable> {
    const { Body: body } = await this.client.send(
      new GetObjectCommand({ Bucket: this.bucket, Key: key }),
    );

    if (!(body instanceof Readable)) {
      throw new Error('Storage returned no content');
    }

    return body;
  }

  async writeObject(
    key: string,
    content: Readable,
    approximateSizeBytes: number,
  ): Promise<void> {
    const upload = new Upload({
      client: this.client,
      params: { Bucket: this.bucket, Key: key, Body: content },
      partSize: Math.max(
        MIN_STREAM_PART_SIZE_BYTES,
        Math.ceil(approximateSizeBytes / MAX_PARTS_PER_STREAM),
      ),
    });

    try {
      await upload.done();
    } finally {
      // After an error, nobody reads the rest.
      content.destroy();
    }
  }

  async hasObject(key: string): Promise<boolean> {
    try {
      await this.client.send(
        new HeadObjectCommand({ Bucket: this.bucket, Key: key }),
      );

      return true;
    } catch (error) {
      if (error instanceof NotFound) {
        return false;
      }

      throw error;
    }
  }

  async deleteObject(key: string): Promise<void> {
    await this.client.send(
      new DeleteObjectCommand({ Bucket: this.bucket, Key: key }),
    );
  }

  private toRequest({ key, uploadId }: StorageUpload): {
    Bucket: string;
    Key: string;
    UploadId: string;
  } {
    return { Bucket: this.bucket, Key: key, UploadId: uploadId };
  }

  private toStoredPart({ PartNumber, Size, ETag }: Part): StoredPart {
    if (PartNumber === undefined || Size === undefined || !ETag) {
      throw new Error('Storage returned an incomplete part');
    }

    return { partNumber: PartNumber, sizeBytes: Size, etag: ETag };
  }
}
