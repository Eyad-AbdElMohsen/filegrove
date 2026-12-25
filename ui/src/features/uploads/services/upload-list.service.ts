import type { UploadProgress } from '@filegrove/sdk';
import { SCREEN_UPDATE_MILLISECONDS } from '../constants/upload.constant.js';
import type { UploadItem } from '../types/upload-item.type.js';

/** The uploads on screen. Every change makes a new list, so React sees it. */
export class UploadListService {
  private items: readonly UploadItem[] = [];

  private readonly listeners = new Set<() => void>();

  private lastId = 0;

  private timer: ReturnType<typeof setTimeout> | null = null;

  readonly getItems = (): readonly UploadItem[] => this.items;

  readonly subscribe = (listener: () => void): (() => void) => {
    this.listeners.add(listener);

    return () => {
      this.listeners.delete(listener);
    };
  };

  get(id: string): UploadItem | undefined {
    return this.items.find((item) => item.id === id);
  }

  add(files: { fileName: string; sizeBytes: number }[]): string[] {
    const newItems = files.map((file): UploadItem => {
      this.lastId += 1;

      return {
        ...file,
        id: String(this.lastId),
        sentBytes: 0,
        status: 'waiting',
        error: null,
      };
    });
    this.replace([...this.items, ...newItems]);

    return newItems.map(({ id }) => id);
  }

  update(id: string, changes: Partial<UploadItem>): void {
    this.replace(
      this.items.map((item) =>
        item.id === id ? { ...item, ...changes } : item,
      ),
    );
  }

  showProgress(
    id: string,
    { sentBytes, totalBytes }: UploadProgress,
    isStopped: boolean,
  ): void {
    this.update(id, {
      sentBytes,
      // One that was paused stays so.
      ...(!isStopped && {
        status: sentBytes === totalBytes ? 'finishing' : 'sending',
      }),
    });
  }

  remove(id: string): void {
    this.replace(this.items.filter((item) => item.id !== id));
  }

  /** `getItems` is always new. The screen follows a moment later. */
  private replace(items: readonly UploadItem[]): void {
    this.items = items;
    this.timer ??= setTimeout(() => {
      this.timer = null;

      for (const listener of this.listeners) {
        listener();
      }
    }, SCREEN_UPDATE_MILLISECONDS);
  }
}
