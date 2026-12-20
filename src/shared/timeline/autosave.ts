declare function setTimeout(cb: () => void, ms: number): unknown;
declare function clearTimeout(id: unknown): void;

export type SaveStatus = 'saved' | 'dirty' | 'saving' | 'error';

export interface AutosaveControllerOptions<T> {
  debounceMs?: number;
  maxRetries?: number;
  onSave: (data: T) => Promise<void>;
  onStatusChange?: (status: SaveStatus, error?: Error) => void;
}

export class AutosaveController<T> {
  private readonly debounceMs: number;
  private readonly maxRetries: number;
  private readonly onSave: (data: T) => Promise<void>;
  private readonly onStatusChange?: ((status: SaveStatus, error?: Error) => void) | undefined;

  private status: SaveStatus = 'saved';
  private timer: unknown = null;
  private inFlight: Promise<void> | null = null;
  private pendingData: T | null = null;
  private hasPending = false;

  constructor(options: AutosaveControllerOptions<T>) {
    this.debounceMs = options.debounceMs ?? 2000;
    this.maxRetries = options.maxRetries ?? 2;
    this.onSave = options.onSave;
    this.onStatusChange = options.onStatusChange;
  }

  getStatus(): SaveStatus {
    return this.status;
  }

  private setStatus(status: SaveStatus, error?: Error): void {
    this.status = status;
    this.onStatusChange?.(status, error);
  }

  markDirty(data: T): void {
    this.pendingData = data;
    this.hasPending = true;
    this.setStatus('dirty');

    if (this.timer) {
      clearTimeout(this.timer);
    }
    this.timer = setTimeout(() => {
      this.timer = null;
      void this.flush();
    }, this.debounceMs);
  }

  async flush(): Promise<void> {
    if (this.timer) {
      clearTimeout(this.timer);
      this.timer = null;
    }
    if (this.inFlight) {
      await this.inFlight;
      if (this.hasPending) {
        return this.flush();
      }
      return;
    }
    if (!this.hasPending || this.pendingData === null) {
      return;
    }

    const snapshot = this.pendingData;
    this.hasPending = false;
    this.setStatus('saving');

    this.inFlight = this.executeWithRetry(snapshot);
    try {
      await this.inFlight;
      if (this.hasPending) {
        this.setStatus('dirty');
      } else {
        this.setStatus('saved');
      }
    } catch (err) {
      this.hasPending = true;
      this.pendingData = snapshot;
      this.setStatus('error', err instanceof Error ? err : new Error(String(err)));
      throw err;
    } finally {
      this.inFlight = null;
    }
  }

  private async executeWithRetry(data: T): Promise<void> {
    let lastError: unknown;
    for (let attempt = 0; attempt <= this.maxRetries; attempt++) {
      try {
        await this.onSave(data);
        return;
      } catch (err) {
        lastError = err;
      }
    }
    throw lastError;
  }

  dispose(): void {
    if (this.timer) {
      clearTimeout(this.timer);
      this.timer = null;
    }
  }
}
