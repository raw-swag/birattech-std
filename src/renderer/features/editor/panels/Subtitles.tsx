import { useState } from 'react';
import type { SubtitleCue, SubtitleStylePresetId } from '@shared/subtitles/model';
import { SUBTITLE_STYLE_PRESETS } from '@shared/subtitles/style';
import { lintSubtitles } from '@shared/subtitles/lint';

interface SubtitlesPanelProps {
  cues: SubtitleCue[];
  stylePresetId: SubtitleStylePresetId;
  fps?: number;
  onChangeCues: (cues: SubtitleCue[]) => void;
  onChangeStyle: (presetId: SubtitleStylePresetId) => void;
}

export function Subtitles({
  cues,
  stylePresetId,
  fps = 30,
  onChangeCues,
  onChangeStyle,
}: SubtitlesPanelProps) {
  const [findText, setFindText] = useState('');
  const [replaceText, setReplaceText] = useState('');

  const issues = lintSubtitles(cues, fps);

  const handleUpdateText = (id: string, text: string) => {
    onChangeCues(cues.map((c) => (c.id === id ? { ...c, text } : c)));
  };

  const handleNudge = (id: string, deltaFrames: number) => {
    onChangeCues(
      cues.map((c) =>
        c.id === id
          ? {
              ...c,
              startFrame: Math.max(0, c.startFrame + deltaFrames),
              endFrame: Math.max(1, c.endFrame + deltaFrames),
            }
          : c,
      ),
    );
  };

  const handleSplit = (id: string) => {
    const idx = cues.findIndex((c) => c.id === id);
    if (idx === -1) return;
    const cue = cues[idx]!;
    const mid = Math.floor((cue.startFrame + cue.endFrame) / 2);
    if (mid <= cue.startFrame || mid >= cue.endFrame) return;

    const words = cue.text.split(/\s+/);
    const half = Math.ceil(words.length / 2);
    const first: SubtitleCue = {
      ...cue,
      endFrame: mid,
      text: words.slice(0, half).join(' '),
    };
    const second: SubtitleCue = {
      id: `${cue.id}-b`,
      startFrame: mid,
      endFrame: cue.endFrame,
      text: words.slice(half).join(' ') || cue.text,
    };
    const next = [...cues];
    next.splice(idx, 1, first, second);
    onChangeCues(next);
  };

  const handleFindReplace = () => {
    if (!findText) return;
    onChangeCues(
      cues.map((c) => ({
        ...c,
        text: c.text.split(findText).join(replaceText),
      })),
    );
  };

  return (
    <div className="flex flex-col gap-3 p-3 text-xs text-slate-200">
      <div className="flex items-center justify-between gap-2">
        <span className="font-semibold text-slate-300">Subtitles</span>
        <select
          aria-label="Subtitle style preset"
          value={stylePresetId}
          onChange={(e) => onChangeStyle(e.target.value as SubtitleStylePresetId)}
          className="rounded border border-slate-700 bg-slate-900 px-2 py-1"
        >
          {Object.keys(SUBTITLE_STYLE_PRESETS).map((id) => (
            <option key={id} value={id}>
              {id}
            </option>
          ))}
        </select>
      </div>

      <div className="flex items-center gap-1.5">
        <input
          type="text"
          placeholder="Find"
          aria-label="Find subtitle text"
          value={findText}
          onChange={(e) => setFindText(e.target.value)}
          className="w-1/3 rounded border border-slate-700 bg-slate-900 px-2 py-1"
        />
        <input
          type="text"
          placeholder="Replace"
          aria-label="Replace subtitle text"
          value={replaceText}
          onChange={(e) => setReplaceText(e.target.value)}
          className="w-1/3 rounded border border-slate-700 bg-slate-900 px-2 py-1"
        />
        <button
          type="button"
          onClick={handleFindReplace}
          className="rounded bg-slate-700 px-2 py-1 hover:bg-slate-600"
        >
          Replace All
        </button>
      </div>

      {issues.length > 0 && (
        <div role="alert" className="rounded border border-amber-500/40 bg-amber-950/40 p-2 text-amber-200">
          {issues.map((issue, i) => (
            <div key={`${issue.cueId}-${i}`}>{issue.message}</div>
          ))}
        </div>
      )}

      {cues.length === 0 ? (
        <div className="rounded border border-slate-800 bg-slate-900/50 p-4 text-center text-slate-400">
          No subtitle cues yet.
        </div>
      ) : (
        <ul className="flex flex-col gap-2">
          {cues.map((cue) => (
            <li key={cue.id} className="flex flex-col gap-1.5 rounded border border-slate-800 bg-slate-900 p-2">
              <div className="flex items-center justify-between text-[11px] text-slate-400">
                <span>
                  f{cue.startFrame} - f{cue.endFrame}
                </span>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => handleNudge(cue.id, -5)}
                    className="rounded bg-slate-800 px-1.5 py-0.5 hover:bg-slate-700"
                  >
                    -5f
                  </button>
                  <button
                    type="button"
                    onClick={() => handleNudge(cue.id, 5)}
                    className="rounded bg-slate-800 px-1.5 py-0.5 hover:bg-slate-700"
                  >
                    +5f
                  </button>
                  <button
                    type="button"
                    onClick={() => handleSplit(cue.id)}
                    className="rounded bg-slate-800 px-1.5 py-0.5 hover:bg-slate-700"
                  >
                    Split
                  </button>
                </div>
              </div>
              <textarea
                rows={2}
                aria-label={`Cue ${cue.id} text`}
                value={cue.text}
                onChange={(e) => handleUpdateText(cue.id, e.target.value)}
                className="rounded border border-slate-700 bg-slate-950 px-2 py-1 text-slate-100"
              />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
