import {
  appendFileSync,
  existsSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  renameSync,
  statSync,
} from 'fs';
import { join, resolve } from 'path';
import type { LogLevel } from './config';
import { redactString, redactValue } from './redact';

const LEVEL_PRIORITY: Record<LogLevel, number> = {
  trace: 10,
  debug: 20,
  info: 30,
  warn: 40,
  error: 50,
  fatal: 60,
};

export interface LogEntry {
  timestamp: string;
  level: LogLevel;
  scope: string;
  correlationId?: string;
  message: string;
  data?: unknown;
}

export interface LoggerOptions {
  logsDir: string;
  fallbackDir: string;
  level?: LogLevel;
  maxFileBytes?: number;
}

export class AppLogger {
  private activeDir: string;
  private readonly level: LogLevel;
  private readonly maxFileBytes: number;
  private usingFallback = false;

  constructor(options: LoggerOptions) {
    this.level = options.level ?? 'info';
    this.maxFileBytes = options.maxFileBytes ?? 5 * 1024 * 1024;
    this.activeDir = options.logsDir;

    try {
      mkdirSync(this.activeDir, { recursive: true });
    } catch {
      this.activeDir = options.fallbackDir;
      this.usingFallback = true;
      try {
        mkdirSync(this.activeDir, { recursive: true });
      } catch {
        // Ignore if even fallback fails; write() will safely no-op
      }
    }
  }

  getLogsDir(): string {
    return this.activeDir;
  }

  isUsingFallback(): boolean {
    return this.usingFallback;
  }

  private getCurrentLogFilePath(now = new Date()): string {
    const dateStr = now.toISOString().slice(0, 10);
    return join(this.activeDir, `app-${dateStr}.log`);
  }

  private rotateIfNeeded(filePath: string): void {
    try {
      if (!existsSync(filePath)) return;
      const stats = statSync(filePath);
      if (stats.size >= this.maxFileBytes) {
        const rotatedPath = `${filePath}.${Date.now()}.bak`;
        renameSync(filePath, rotatedPath);
      }
    } catch {
      // Rotation failure must never crash the app
    }
  }

  log(
    level: LogLevel,
    scope: string,
    message: string,
    data?: unknown,
    correlationId?: string,
  ): void {
    if (LEVEL_PRIORITY[level] < LEVEL_PRIORITY[this.level]) return;

    const entry: LogEntry = {
      timestamp: new Date().toISOString(),
      level,
      scope,
      message: redactString(message),
      ...(correlationId ? { correlationId } : {}),
      ...(data !== undefined ? { data: redactValue(data) } : {}),
    };

    const line = `${JSON.stringify(entry)}\n`;
    const filePath = this.getCurrentLogFilePath();
    this.rotateIfNeeded(filePath);

    try {
      appendFileSync(filePath, line, 'utf8');
    } catch {
      // Never crash on log write failure
    }
  }

  trace(scope: string, msg: string, data?: unknown, correlationId?: string) {
    this.log('trace', scope, msg, data, correlationId);
  }
  debug(scope: string, msg: string, data?: unknown, correlationId?: string) {
    this.log('debug', scope, msg, data, correlationId);
  }
  info(scope: string, msg: string, data?: unknown, correlationId?: string) {
    this.log('info', scope, msg, data, correlationId);
  }
  warn(scope: string, msg: string, data?: unknown, correlationId?: string) {
    this.log('warn', scope, msg, data, correlationId);
  }
  error(scope: string, msg: string, data?: unknown, correlationId?: string) {
    this.log('error', scope, msg, data, correlationId);
  }
  fatal(scope: string, msg: string, data?: unknown, correlationId?: string) {
    this.log('fatal', scope, msg, data, correlationId);
  }

  tail(limit = 200): string[] {
    try {
      const canonicalDir = resolve(this.activeDir);
      const files = readdirSync(canonicalDir)
        .filter((f) => f.startsWith('app-') && f.endsWith('.log'))
        .sort();
      const latest = files[files.length - 1];
      if (!latest) return [];

      const target = resolve(canonicalDir, latest);
      if (!target.startsWith(canonicalDir)) return [];

      const content = readFileSync(target, 'utf8');
      const lines = content.trim().split('\n').filter(Boolean);
      return lines.slice(-Math.max(1, Math.min(1000, limit)));
    } catch {
      return [];
    }
  }
}
