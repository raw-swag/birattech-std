export type JobStatus =
  | 'queued'
  | 'running'
  | 'completed'
  | 'failed'
  | 'cancelled'
  | 'interrupted';

export interface JobContext {
  jobId: string;
  signal: AbortSignal;
  reportProgress: (progress: number) => void;
}

export type JobHandler<TPayload = unknown, TResult = unknown> = (
  payload: TPayload,
  ctx: JobContext,
) => Promise<TResult>;
