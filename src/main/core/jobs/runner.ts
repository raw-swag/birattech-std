import type { Db } from '../../db/client';
import { JobQueue } from './queue';
import type { JobHandler } from './types';

interface PendingItem {
  id: string;
  type: string;
  payload: unknown;
}

export class JobRunner {
  readonly queue: JobQueue;
  private readonly handlers = new Map<string, JobHandler>();
  private readonly pending: PendingItem[] = [];
  private readonly controllers = new Map<string, AbortController>();
  private activeCount = 0;

  constructor(
    db: Db,
    private readonly concurrency = 2,
    private readonly onProgress?: (event: {
      id: string;
      type: string;
      status: string;
      progress: number;
    }) => void,
  ) {
    this.queue = new JobQueue(db);
  }

  register<TPayload, TResult>(type: string, handler: JobHandler<TPayload, TResult>): void {
    this.handlers.set(type, handler as JobHandler);
  }

  submit(type: string, payload: unknown): string {
    if (!this.handlers.has(type)) {
      throw new Error(`No job handler registered for type "${type}"`);
    }
    const id = this.queue.enqueue(type, payload);
    this.pending.push({ id, type, payload });
    this.onProgress?.({ id, type, status: 'queued', progress: 0 });
    void this.pump();
    return id;
  }

  cancel(id: string): boolean {
    const pendingIdx = this.pending.findIndex((p) => p.id === id);
    if (pendingIdx !== -1) {
      const [removed] = this.pending.splice(pendingIdx, 1);
      this.queue.markCancelled(id);
      if (removed) {
        this.onProgress?.({ id, type: removed.type, status: 'cancelled', progress: 0 });
      }
      return true;
    }

    const controller = this.controllers.get(id);
    if (controller) {
      controller.abort();
      return true;
    }

    return false;
  }

  private async pump(): Promise<void> {
    while (this.activeCount < this.concurrency && this.pending.length > 0) {
      const item = this.pending.shift();
      if (!item) break;
      const handler = this.handlers.get(item.type);
      if (!handler) continue;

      this.activeCount += 1;
      const controller = new AbortController();
      this.controllers.set(item.id, controller);
      this.queue.markRunning(item.id);
      this.onProgress?.({ id: item.id, type: item.type, status: 'running', progress: 0 });

      void (async () => {
        try {
          const result = await handler(item.payload, {
            jobId: item.id,
            signal: controller.signal,
            reportProgress: (progress) => {
              this.queue.updateProgress(item.id, progress);
              this.onProgress?.({ id: item.id, type: item.type, status: 'running', progress });
            },
          });
          if (controller.signal.aborted) {
            this.queue.markCancelled(item.id);
            this.onProgress?.({ id: item.id, type: item.type, status: 'cancelled', progress: 0 });
          } else {
            this.queue.markCompleted(item.id, result);
            this.onProgress?.({ id: item.id, type: item.type, status: 'completed', progress: 1 });
          }
        } catch (err) {
          if (controller.signal.aborted) {
            this.queue.markCancelled(item.id);
            this.onProgress?.({ id: item.id, type: item.type, status: 'cancelled', progress: 0 });
          } else {
            this.queue.markFailed(item.id, err);
            this.onProgress?.({ id: item.id, type: item.type, status: 'failed', progress: 0 });
          }
        } finally {
          this.controllers.delete(item.id);
          this.activeCount -= 1;
          void this.pump();
        }
      })();
    }
  }
}
