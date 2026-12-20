import type { Clip } from '@shared/timeline/model';

interface TransformPropsPanelProps {
  clip: Clip;
  onChange: (patch: Partial<Clip>) => void;
}

export function TransformProps({ clip, onChange }: TransformPropsPanelProps) {
  const { transform } = clip;

  const updateTransform = (key: keyof typeof transform, value: number) => {
    onChange({
      transform: {
        ...transform,
        [key]: Number.isFinite(value) ? value : 0,
      },
    });
  };

  return (
    <div className="flex flex-col gap-2 text-xs text-slate-200">
      <div className="font-semibold text-slate-300">Transform &amp; Playback</div>
      <div className="grid grid-cols-2 gap-2">
        <label className="flex flex-col gap-1">
          <span className="text-slate-400">X</span>
          <input
            type="number"
            aria-label="Position X"
            value={transform.x}
            onChange={(e) => updateTransform('x', Number(e.target.value))}
            className="rounded border border-slate-700 bg-slate-900 px-2 py-1"
          />
        </label>
        <label className="flex flex-col gap-1">
          <span className="text-slate-400">Y</span>
          <input
            type="number"
            aria-label="Position Y"
            value={transform.y}
            onChange={(e) => updateTransform('y', Number(e.target.value))}
            className="rounded border border-slate-700 bg-slate-900 px-2 py-1"
          />
        </label>
        <label className="flex flex-col gap-1">
          <span className="text-slate-400">Scale</span>
          <input
            type="number"
            step="0.05"
            min="0.05"
            aria-label="Scale"
            value={transform.scale}
            onChange={(e) => updateTransform('scale', Math.max(0.05, Number(e.target.value)))}
            className="rounded border border-slate-700 bg-slate-900 px-2 py-1"
          />
        </label>
        <label className="flex flex-col gap-1">
          <span className="text-slate-400">Rotation</span>
          <input
            type="number"
            aria-label="Rotation"
            value={transform.rotation}
            onChange={(e) => updateTransform('rotation', Number(e.target.value))}
            className="rounded border border-slate-700 bg-slate-900 px-2 py-1"
          />
        </label>
      </div>
      <label className="flex flex-col gap-1">
        <span className="text-slate-400">Opacity ({Math.round(transform.opacity * 100)}%)</span>
        <input
          type="range"
          min="0"
          max="1"
          step="0.01"
          aria-label="Opacity"
          value={transform.opacity}
          onChange={(e) => updateTransform('opacity', Number(e.target.value))}
        />
      </label>
      <label className="flex flex-col gap-1">
        <span className="text-slate-400">Speed ({clip.speed}x)</span>
        <input
          type="range"
          min="0.25"
          max="4"
          step="0.05"
          aria-label="Speed"
          value={clip.speed}
          onChange={(e) => onChange({ speed: Number(e.target.value) })}
        />
      </label>
      <label className="flex flex-col gap-1">
        <span className="text-slate-400">Volume ({Math.round(clip.audio.volume * 100)}%)</span>
        <input
          type="range"
          min="0"
          max="2"
          step="0.05"
          aria-label="Volume"
          value={clip.audio.volume}
          onChange={(e) =>
            onChange({
              audio: { ...clip.audio, volume: Number(e.target.value) },
            })
          }
        />
      </label>
    </div>
  );
}
