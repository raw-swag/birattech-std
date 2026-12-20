import type { Clip, TextStyle } from '@shared/timeline/model';

interface TextPropsPanelProps {
  clip: Clip;
  brandSwatches?: string[] | undefined;
  onChange: (patch: Partial<Clip>) => void;
}

const DEFAULT_STYLE: TextStyle = {
  fontFamily: 'Inter',
  fontSize: 56,
  fontWeight: 700,
  color: '#FFFFFF',
  strokeColor: '#000000',
  strokeWidth: 0,
  shadowColor: 'rgba(0,0,0,0.6)',
  shadowBlur: 0,
  align: 'center',
  lineHeight: 1.2,
  letterSpacing: 0,
  maxWidth: 900,
};

export function TextProps({
  clip,
  brandSwatches = ['#FFFFFF', '#0F172A', '#0E7490', '#F59E0B'],
  onChange,
}: TextPropsPanelProps) {
  const style = clip.textStyle ?? DEFAULT_STYLE;

  const updateStyle = <K extends keyof TextStyle>(key: K, value: TextStyle[K]) => {
    onChange({
      textStyle: {
        ...style,
        [key]: value,
      },
    });
  };

  return (
    <div className="flex flex-col gap-2 text-xs text-slate-200">
      <div className="font-semibold text-slate-300">Text Overlay</div>
      <label className="flex flex-col gap-1">
        <span className="text-slate-400">Content</span>
        <textarea
          aria-label="Text content"
          rows={2}
          value={clip.textContent ?? ''}
          onChange={(e) => onChange({ textContent: e.target.value })}
          className="rounded border border-slate-700 bg-slate-900 px-2 py-1"
        />
      </label>
      <div className="grid grid-cols-2 gap-2">
        <label className="flex flex-col gap-1">
          <span className="text-slate-400">Font</span>
          <input
            type="text"
            aria-label="Font family"
            value={style.fontFamily}
            onChange={(e) => updateStyle('fontFamily', e.target.value)}
            className="rounded border border-slate-700 bg-slate-900 px-2 py-1"
          />
        </label>
        <label className="flex flex-col gap-1">
          <span className="text-slate-400">Size</span>
          <input
            type="number"
            min="8"
            max="240"
            aria-label="Font size"
            value={style.fontSize}
            onChange={(e) => updateStyle('fontSize', Math.max(8, Number(e.target.value)))}
            className="rounded border border-slate-700 bg-slate-900 px-2 py-1"
          />
        </label>
      </div>
      <div className="flex items-center gap-2">
        <label className="flex items-center gap-1.5">
          <span className="text-slate-400">Color</span>
          <input
            type="color"
            aria-label="Text color"
            value={style.color}
            onChange={(e) => updateStyle('color', e.target.value)}
            className="h-6 w-8 cursor-pointer rounded border border-slate-700 bg-transparent"
          />
        </label>
        <div className="flex items-center gap-1">
          {brandSwatches.map((swatch) => (
            <button
              key={swatch}
              type="button"
              aria-label={`Apply color ${swatch}`}
              onClick={() => updateStyle('color', swatch)}
              style={{ backgroundColor: swatch }}
              className="h-4 w-4 rounded-full border border-slate-600"
            />
          ))}
        </div>
      </div>
      <div className="grid grid-cols-2 gap-2">
        <label className="flex flex-col gap-1">
          <span className="text-slate-400">Stroke Width</span>
          <input
            type="number"
            min="0"
            max="20"
            aria-label="Stroke width"
            value={style.strokeWidth}
            onChange={(e) => updateStyle('strokeWidth', Math.max(0, Number(e.target.value)))}
            className="rounded border border-slate-700 bg-slate-900 px-2 py-1"
          />
        </label>
        <label className="flex flex-col gap-1">
          <span className="text-slate-400">Align</span>
          <select
            aria-label="Text align"
            value={style.align}
            onChange={(e) => updateStyle('align', e.target.value as TextStyle['align'])}
            className="rounded border border-slate-700 bg-slate-900 px-2 py-1"
          >
            <option value="left">Left</option>
            <option value="center">Center</option>
            <option value="right">Right</option>
          </select>
        </label>
      </div>
    </div>
  );
}
