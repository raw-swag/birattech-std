import type { SubtitleCue, SubtitleStyle } from './model';

/**
 * Escapes ASS override-tag characters (braces and backslashes) to prevent tag injection.
 */
export function escapeAssText(text: string): string {
  return text
    .replace(/\\/g, '\\\\')
    .replace(/\{/g, '\\{')
    .replace(/\}/g, '\\}')
    .replace(/\r?\n/g, '\\N');
}

function hexToAssColor(hex: string): string {
  const clean = hex.replace(/^#/, '');
  if (clean.length !== 6) return '&H00FFFFFF';
  const r = clean.slice(0, 2);
  const g = clean.slice(2, 4);
  const b = clean.slice(4, 6);
  return `&H00${b}${g}${r}`.toUpperCase();
}

function formatAssTime(frame: number, fps: number): string {
  const totalCs = Math.max(0, Math.round((frame / fps) * 100));
  const cs = totalCs % 100;
  const totalSecs = Math.floor(totalCs / 100);
  const secs = totalSecs % 60;
  const totalMins = Math.floor(totalSecs / 60);
  const mins = totalMins % 60;
  const hours = Math.floor(totalMins / 60);
  const pad = (n: number, w = 2) => String(n).padStart(w, '0');
  return `${hours}:${pad(mins)}:${pad(secs)}.${pad(cs)}`;
}

export function generateAss(
  cues: SubtitleCue[],
  style: SubtitleStyle,
  fps = 30,
  width = 1080,
  height = 1920,
): string {
  const header = [
    '[Script Info]',
    'ScriptType: v4.00+',
    `PlayResX: ${width}`,
    `PlayResY: ${height}`,
    '',
    '[V4+ Styles]',
    'Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding',
    `Style: Default,${style.fontFamily},${style.fontSize},${hexToAssColor(style.primaryColor)},${hexToAssColor(style.primaryColor)},${hexToAssColor(style.outlineColor)},&H80000000,1,0,0,0,100,100,0,0,1,${style.outlineWidth},0,2,40,40,${style.marginV},1`,
    '',
    '[Events]',
    'Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text',
  ];

  const events = cues.map(
    (cue) =>
      `Dialogue: 0,${formatAssTime(cue.startFrame, fps)},${formatAssTime(cue.endFrame, fps)},Default,,0,0,0,,${escapeAssText(cue.text)}`,
  );

  return [...header, ...events].join('\n');
}
