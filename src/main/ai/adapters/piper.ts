import { spawn } from 'node:child_process';
import { existsSync } from 'node:fs';

export interface PiperTtsOptions {
  binaryPath: string;
  modelPath: string;
  lengthScale?: number; // inverse of speed: 1.0 = normal
}

export interface DurationFitResult {
  fits: boolean;
  deltaFrames: number;
  recommendation: 'ok' | 'adjust-clip-speed' | 'edit-script';
}

export function evaluateDurationFit(
  generatedFrames: number,
  targetSceneFrames: number,
  toleranceFrames = 15,
): DurationFitResult {
  const deltaFrames = generatedFrames - targetSceneFrames;
  if (Math.abs(deltaFrames) <= toleranceFrames) {
    return { fits: true, deltaFrames, recommendation: 'ok' };
  }
  return {
    fits: false,
    deltaFrames,
    recommendation: deltaFrames > 0 ? 'edit-script' : 'adjust-clip-speed',
  };
}

export async function synthesizeWithPiper(
  text: string,
  outputWavPath: string,
  options: PiperTtsOptions,
): Promise<void> {
  if (!existsSync(options.binaryPath)) {
    throw new Error(`Piper binary not found: ${options.binaryPath}`);
  }
  if (!existsSync(options.modelPath)) {
    throw new Error(`Piper voice model not found: ${options.modelPath}`);
  }

  return new Promise((resolve, reject) => {
    const args = ['--model', options.modelPath, '--output_file', outputWavPath];
    if (options.lengthScale !== undefined) {
      args.push('--length_scale', String(options.lengthScale));
    }

    const proc = spawn(options.binaryPath, args, { windowsHide: true });
    const errChunks: Buffer[] = [];
    proc.stderr.on('data', (c: Buffer) => errChunks.push(c));
    proc.on('error', reject);
    proc.on('close', (code) => {
      if (code !== 0) {
        reject(
          new Error(
            `Piper exited with code ${code ?? -1}: ${Buffer.concat(errChunks).toString('utf8')}`,
          ),
        );
        return;
      }
      resolve();
    });

    proc.stdin.write(text);
    proc.stdin.end();
  });
}
