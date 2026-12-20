import type { AppErrorDTO } from './errors';

export type Result<T, E = AppErrorDTO> =
  | { ok: true; value: T }
  | { ok: false; error: E };

export function ok<T>(value: T): Result<T, never> {
  return { ok: true, value };
}

export function err<E = AppErrorDTO>(error: E): Result<never, E> {
  return { ok: false, error };
}
