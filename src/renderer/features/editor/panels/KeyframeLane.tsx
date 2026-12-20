import type { Clip, KeyframeEasing, KeyframeTracks } from '@shared/timeline/model';
import { KEYFRAME_EASINGS } from '@shared/timeline/model';
import { removeKeyframe, upsertKeyframe } from '@shared/timeline/ops/keyframes';
import { Diamond, Trash2 } from 'lucide-react';
import { useState } from 'react';

interface KeyframeLaneProps {
  clip: Clip;
  currentLocalFrame: number;
  onChange: (patch: Partial<Clip>) => void;
}

const PROPS: Array<keyof KeyframeTracks> = ['x', 'y', 'scale', 'rotation', 'opacity'];

export function KeyframeLane({ clip, currentLocalFrame, onChange }: KeyframeLaneProps) {
  const [selectedProp, setSelectedProp] = useState<keyof KeyframeTracks>('opacity');
  const [easing, setEasing] = useState<KeyframeEasing>('linear');

  const kfs = clip.keyframes?.[selectedProp] ?? [];

  const handleAdd = () => {
    const currentValue = clip.transform[selectedProp];
    const next = upsertKeyframe(kfs, {
      frame: Math.max(0, currentLocalFrame),
      value: currentValue,
      easing,
    });
    onChange({
      keyframes: {
        ...clip.keyframes,
        [selectedProp]: next,
      },
    });
  };

  const handleRemove = (frame: number) => {
    onChange({
      keyframes: {
        ...clip.keyframes,
        [selectedProp]: removeKeyframe(kfs, frame),
      },
    });
  };

  return (
    <div className="flex flex-col gap-2 text-xs text-slate-200">
      <div className="font-semibold text-slate-300">Keyframes</div>
      <div className="flex items-center gap-1.5">
        <select
          aria-label="Keyframe property"
          value={selectedProp}
          onChange={(e) => setSelectedProp(e.target.value as keyof KeyframeTracks)}
          className="rounded border border-slate-700 bg-slate-900 px-2 py-1"
        >
          {PROPS.map((p) => (
            <option key={p} value={p}>
              {p}
            </option>
          ))}
        </select>
        <select
          aria-label="Keyframe easing"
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
        <button
          type="button"
          onClick={handleAdd}
          className="inline-flex items-center gap-1 rounded bg-cyan-700 px-2 py-1 text-white hover:bg-cyan-600"
        >
          <Diamond className="h-3 w-3" />
          Add
        </button>
      </div>
      {kfs.length === 0 ? (
        <div className="text-slate-500">No keyframes for {selectedProp}.</div>
      ) : (
        <ul className="flex flex-col gap-1">
          {kfs.map((kf) => (
            <li
              key={kf.frame}
              className="flex items-center justify-between rounded border border-slate-800 bg-slate-900 px-2 py-1"
            >
              <span>
                f{kf.frame}: {kf.value} ({kf.easing})
              </span>
              <button
                type="button"
                aria-label={`Delete keyframe at frame ${kf.frame}`}
                onClick={() => handleRemove(kf.frame)}
                className="text-slate-400 hover:text-rose-400"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
