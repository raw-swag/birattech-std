import type { z } from 'zod';

export interface ChannelDef<
  TName extends string,
  TReq extends z.ZodTypeAny,
  TRes extends z.ZodTypeAny,
> {
  readonly name: TName;
  readonly request: TReq;
  readonly response: TRes;
}

export function defineChannel<
  TName extends string,
  TReq extends z.ZodTypeAny,
  TRes extends z.ZodTypeAny,
>(def: ChannelDef<TName, TReq, TRes>): ChannelDef<TName, TReq, TRes> {
  return def;
}

export interface EventDef<TName extends string, TPayload extends z.ZodTypeAny> {
  readonly name: TName;
  readonly payload: TPayload;
}

export function defineEvent<TName extends string, TPayload extends z.ZodTypeAny>(
  def: EventDef<TName, TPayload>,
): EventDef<TName, TPayload> {
  return def;
}
