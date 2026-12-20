import { z } from 'zod';
import { AppError, type AppErrorDTO } from '@shared/errors';
import { createId } from '@shared/ids';
import { err, ok, type Result } from '@shared/result';
import type { ChannelDef } from '@shared/ipc/define';

export function isAllowedSenderUrl(senderUrl: string, devServerUrl?: string): boolean {
  if (!senderUrl) return false;
  try {
    const parsed = new URL(senderUrl);
    if (parsed.protocol === 'file:') {
      return true;
    }
    if (devServerUrl) {
      return parsed.origin === new URL(devServerUrl).origin;
    }
    return false;
  } catch {
    return false;
  }
}

export async function executeValidatedHandler<
  TName extends string,
  TReq extends z.ZodTypeAny,
  TRes extends z.ZodTypeAny,
>(
  channel: ChannelDef<TName, TReq, TRes>,
  handler: (input: z.infer<TReq>) => Promise<z.infer<TRes>> | z.infer<TRes>,
  rawPayload: unknown,
  senderUrl: string,
  devServerUrl?: string,
): Promise<Result<z.infer<TRes>, AppErrorDTO>> {
  const correlationId = createId();

  if (!isAllowedSenderUrl(senderUrl, devServerUrl)) {
    return err({
      code: 'FORBIDDEN',
      message: 'IPC sender origin is not allowed.',
      correlationId,
    });
  }

  const reqParsed = channel.request.safeParse(rawPayload);
  if (!reqParsed.success) {
    return err({
      code: 'VALIDATION_ERROR',
      message: `Invalid request payload for channel "${channel.name}".`,
      details: reqParsed.error.flatten(),
      correlationId,
    });
  }

  try {
    const result = await handler(reqParsed.data);
    const resParsed = channel.response.safeParse(result);
    if (!resParsed.success) {
      console.error(`[IPC:${correlationId}] Response schema mismatch on "${channel.name}"`, resParsed.error);
      return err({
        code: 'INTERNAL_ERROR',
        message: 'Internal IPC response validation error.',
        correlationId,
      });
    }
    return ok(resParsed.data);
  } catch (error) {
    if (error instanceof AppError) {
      return err(error.toDTO());
    }
    console.error(`[IPC:${correlationId}] Unhandled error on "${channel.name}"`, error);
    return err({
      code: 'INTERNAL_ERROR',
      message: 'An unexpected internal error occurred.',
      correlationId,
    });
  }
}
