import { PassThrough } from 'node:stream';
import type { Readable } from 'node:stream';
import { Injectable } from '@nestjs/common';
import { ZipFile } from 'yazl';
import { StorageProvider } from '../../../storage/providers/storage.provider.js';
import { getFileKey } from '../../data/utilities/get-file-key.utility.js';
import type { ZipEntry } from '../types/zip-entry.type.js';

/**
 * Builds a zip while it is read. It opens one file at a time and keeps only
 * small pieces in memory. Most large files are compressed already, so the zip
 * only stores them.
 */
@Injectable()
export class ZipStreamService {
  constructor(private readonly storageProvider: StorageProvider) {}

  create(entries: ZipEntry[]): Readable {
    const zip = new ZipFile();
    const output = new PassThrough();

    for (const { path, fileId, sizeBytes, updatedAt } of entries) {
      if (fileId) {
        zip.addReadStreamLazy(
          path,
          { mtime: updatedAt, compress: false, size: sizeBytes },
          (callback) => {
            void this.openFile(fileId, output, callback);
          },
        );
      } else {
        zip.addEmptyDirectory(path, { mtime: updatedAt });
      }
    }

    zip.on('error', (error) => {
      output.destroy(toError(error));
    });
    zip.outputStream.pipe(output);
    zip.end();

    return output;
  }

  /** Ends the zip when the file fails, and the file when the zip ends early. */
  private async openFile(
    fileId: string,
    output: PassThrough,
    callback: (error: null, file: Readable) => void,
  ): Promise<void> {
    try {
      const file = await this.storageProvider.readObject(getFileKey(fileId));

      if (output.destroyed) {
        file.destroy();

        return;
      }

      // The zip does not listen for this, and it would stop the process.
      file.on('error', (error) => {
        output.destroy(error);
      });
      output.once('close', () => {
        file.destroy();
      });
      callback(null, file);
    } catch (error) {
      output.destroy(toError(error));
    }
  }
}

function toError(error: unknown): Error {
  return error instanceof Error ? error : new Error(String(error));
}
