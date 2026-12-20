import { spawn } from 'node:child_process';

export function parsePcm16Peaks(buffer: Buffer, bucketCount: number): number[] {
  if (bucketCount <= 0 || buffer.length < 2) return [];
  const totalSamples = Math.floor(buffer.length / 2);
  const samplesPerBucket = Math.max(1, Math.floor(totalSamples / bucketCount));
  const peaks: number[] = [];

  for (let b = 0; b < bucketCount; b++) {
    const startSample = b * samplesPerBucket;
    const endSample = Math.min(totalSamples, startSample + samplesPerBucket);
    let maxAmp = 0;
    for (let s = startSample; s < endSample; s++) {
      const val = Math.abs(buffer.readInt16LE(s * 2)) / 32768;
      if (val > maxAmp) maxAmp = val;
    }
    peaks.push(Number(maxAmp.toFixed(4)));
  }

  return peaks;
}

export async function extractWaveformPeaks(
  ffmpegPath: string,
  inputPath: string,
  bucketCount = 64,
): Promise<number[]> {
  return new Promise((resolve, reject) => {
    const proc = spawn(
      ffmpegPath,
      ['-i', inputPath, '-ac', '1', '-ar', '8000', '-f', 's16le', 'pipe:1'],
      { windowsHide: true },
    );

    const chunks: Buffer[] = [];
    proc.stdout.on('data', (chunk: Buffer) => chunks.push(chunk));
    proc.on('error', reject);
    proc.on('close', (code) => {
      if (code !== 0) {
        reject(new Error(`FFmpeg waveform extraction failed with code ${code ?? -1}`));
        return;
      }
      resolve(parsePcm16Peaks(Buffer.concat(chunks), bucketCount));
    });
  });
}
