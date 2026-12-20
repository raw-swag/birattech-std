import type { z } from 'zod';

export type AiErrorCode =
  | 'PROVIDER_UNREACHABLE'
  | 'MODEL_NOT_FOUND'
  | 'TIMEOUT'
  | 'INVALID_OUTPUT'
  | 'CANCELLED';

export class AiError extends Error {
  constructor(
    public readonly code: AiErrorCode,
    message: string,
    public readonly raw?: string,
  ) {
    super(message);
    this.name = 'AiError';
  }
}

export type ProviderKind = 'llm' | 'stt' | 'tts' | 'image';

export interface ProviderHealth {
  ok: boolean;
  checkedAt: number;
  message?: string;
}

export interface StructuredAttempt {
  attempt: number;
  raw: string;
  valid: boolean;
  error?: string;
}

export interface StructuredResult<T> {
  ok: boolean;
  value?: T;
  raw: string;
  attempts: StructuredAttempt[];
  errorCode?: AiErrorCode;
}

export interface LlmGenerateParams {
  model: string;
  temperature?: number;
  maxTokens?: number;
}

export interface LlmProvider {
  readonly id: string;
  listModels(): Promise<string[]>;
  checkHealth(): Promise<ProviderHealth>;
  generateStructured<T>(req: {
    schema: z.ZodType<T>;
    system: string;
    user: string;
    params: LlmGenerateParams;
    signal?: AbortSignal;
  }): Promise<StructuredResult<T>>;
}

export interface SttProvider {
  readonly id: string;
  checkHealth(): Promise<ProviderHealth>;
  transcribe(audioPath: string, signal?: AbortSignal): Promise<{ text: string; words: unknown[] }>;
}

export interface TtsProvider {
  readonly id: string;
  checkHealth(): Promise<ProviderHealth>;
  synthesize(text: string, voice: string, outPath: string, signal?: AbortSignal): Promise<string>;
}

export interface ImageProvider {
  readonly id: string;
  checkHealth(): Promise<ProviderHealth>;
  generateImage(prompt: string, outPath: string, signal?: AbortSignal): Promise<string>;
}
