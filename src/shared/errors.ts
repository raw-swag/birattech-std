export type AppErrorCode =
  | 'VALIDATION_ERROR'
  | 'NOT_FOUND'
  | 'UNAUTHORIZED'
  | 'FORBIDDEN'
  | 'CONFLICT'
  | 'INTERNAL_ERROR';

export interface AppErrorDTO {
  code: AppErrorCode | (string & {});
  message: string;
  details?: unknown;
  correlationId: string;
}

export class AppError extends Error {
  public readonly code: AppErrorCode | (string & {});
  public readonly details?: unknown;
  public readonly correlationId: string;

  constructor(
    code: AppErrorCode | (string & {}),
    message: string,
    correlationId: string,
    details?: unknown,
  ) {
    super(message);
    this.name = 'AppError';
    this.code = code;
    this.correlationId = correlationId;
    this.details = details;
  }

  toDTO(): AppErrorDTO {
    return {
      code: this.code,
      message: this.message,
      correlationId: this.correlationId,
      ...(this.details !== undefined ? { details: this.details } : {}),
    };
  }
}

export function isAppErrorDTO(value: unknown): value is AppErrorDTO {
  if (typeof value !== 'object' || value === null) return false;
  const candidate = value as Record<string, unknown>;
  return (
    typeof candidate['code'] === 'string' &&
    typeof candidate['message'] === 'string' &&
    typeof candidate['correlationId'] === 'string'
  );
}
