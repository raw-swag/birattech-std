import { useState } from 'react';
import { KEYFRAME_EASINGS, type Clip, type KeyframeEasing } from '@shared/timeline/model';
import { applyAnimationPreset, getSupportedPresets } from '@shared/timeline/animation/presets';

interface AnimationPropsPanelProps {
  clip: Clip;
  onChange: (patch: Partial<Clip>) => void;
}

export function AnimationProps({ clip, onChange }: AnimationPropsPanelProps) {
  const presets = getSupportedPresets();
  const [presetId, setPresetId] = useState<string>(presets[0]?.id ?? 'fade-in');
  const [durationFrames, setDurationFrames] = useState<number>(15);
  const [easing, setEasing] = useState<KeyframeEasing>('easeOut');

  const handleApply = () => {
    const updated = applyAnimationPreset(clip, presetId, { durationFrames, easing });
    if (updated.keyframes) {
      onChange({ keyframes: updated.keyframes });
    }
  };

  return (
    <div className="flex flex-col gap-2 text-xs text-slate-200">
      <div className="font-semibold text-slate-300">Animation Presets</div>
      <div className="grid grid-cols-2 gap-2">
        <label className="flex flex-col gap-1">
          <span className="text-slate-400">Preset</span>
          <select
            aria-label="Animation preset"
            value={presetId}
            onChange={(e) => setPresetId(e.target.value)}
            className="rounded border border-slate-700 bg-slate-900 px-2 py-1"
          >
            {presets.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </select>
        </label>
        <label className="flex flex-col gap-1">
          <span className="text-slate-400">Duration (frames)</span>
          <input
            type="number"
            min="1"
            max={clip.durationFrames}
            aria-label="Animation duration"
            value={durationFrames}
            onChange={(e) => setDurationFrames(Math.max(1, Number(e.target.value)))}
            className="rounded border border-slate-700 bg-slate-900 px-2 py-1"
          />
        </label>
      </div>
      <div className="flex items-end gap-2">
        <label className="flex flex-1 flex-col gap-1">
          <span className="text-slate-400">Easing</span>
          <select
            aria-label="Animation easing"
            value={easing}
            onChange={(e) => setEasing(e.target.value as KeyframeEasing)}
            className="rounded border border-slate-700 bg-slate-900 px-2 py-1"
          >
            {KEYFRAME_EASINGS.map((e) => (
              <option key={e} value={e}>
                {e}
              </option>
            ))}
          </select>
        </label>
        <button
          type="button"
          onClick={handleApply}
          className="rounded bg-cyan-700 px-3 py-1 font-medium text-white hover:bg-cyan-600"
        >
          Apply
        </button>
      </div>
    </div>
  );
}
