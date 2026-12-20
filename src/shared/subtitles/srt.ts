import type { SubtitleCue } from './model';

function parseSrtTimecode(tc: string, fps: number): number {
  const m = tc.trim().match(/^(\d{2}):(\d{2}):(\d{2})[,.](\d{3})$/);
  if (!m) throw new Error(`Invalid SRT timecode: "${tc}"`);
  const hours = Number(m[1]);
  const mins = Number(m[2]);
  const secs = Number(m[3]);
  const ms = Number(m[4]);
  const totalSeconds = hours * 3600 + mins * 60 + secs + ms / 1000;
  return Math.round(totalSeconds * fps);
}

function formatSrtTimecode(frame: number, fps: number): string {
  const totalMs = Math.max(0, Math.round((frame / fps) * 1000));
  const ms = totalMs % 1000;
  const totalSecs = Math.floor(totalMs / 1000);
  const secs = totalSecs % 60;
  const totalMins = Math.floor(totalSecs / 60);
  const mins = totalMins % 60;
  const hours = Math.floor(totalMins / 60);
  const pad = (n: number, w = 2) => String(n).padStart(w, '0');
  return `${pad(hours)}:${pad(mins)}:${pad(secs)},${pad(ms, 3)}`;
}

export function parseSrt(input: string, fps = 30): SubtitleCue[] {
  const blocks = input.trim().split(/\r?\n\r?\n+/);
  const cues: SubtitleCue[] = [];

  for (let i = 0; i < blocks.length; i++) {
    const block = blocks[i]?.trim();
    if (!block) continue;
    const lines = block.split(/\r?\n/);
    const timeLineIdx = lines.findIndex((l) => l.includes('-->'));
    if (timeLineIdx === -1) {
      throw new Error(`Malformed SRT block at index ${i}`);
    }
    const [startRaw, endRaw] = lines[timeLineIdx]!.split('-->');
    if (!startRaw || !endRaw) {
      throw new Error(`Malformed SRT timecode line: "${lines[timeLineIdx]}"`);
    }
    const startFrame = parseSrtTimecode(startRaw, fps);
    const endFrame = parseSrtTimecode(endRaw, fps);
    const text = lines.slice(timeLineIdx + 1).join('\n').trim();
    cues.push({
      id: `cue-${i + 1}`,
      startFrame,
      endFrame,
      text,
    });
  }

  return cues;
}

export function serializeSrt(cues: SubtitleCue[], fps = 30): string {
  return cues
    .map(
      (cue, idx) =>
        `${idx + 1}\n${formatSrtTimecode(cue.startFrame, fps)} --> ${formatSrtTimecode(cue.endFrame, fps)}\n${cue.text}`,
    )
    .join('\n\n');
}
