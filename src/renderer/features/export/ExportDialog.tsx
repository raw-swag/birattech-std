import { useState } from 'react';
import type { TimelineProject } from '@shared/timeline/model';
import { RENDER_PRESETS, type RenderPreset } from '@shared/render/plan';
import { runExportPreflight } from '@shared/render/preflight';

interface ExportDialogProps {
  project: TimelineProject;
  onStartExport: (presetId: RenderPreset['id']) => void;
  progressPercent?: number | null;
  onCancel?: () => void;
}

export function ExportDialog({
  project,
  onStartExport,
  progressPercent = null,
  onCancel,
}: ExportDialogProps) {
  const [presetId, setPresetId] = useState<RenderPreset['id']>('instagram-reels-1080p');
  const issues = runExportPreflight(project);
  const hasErrors = issues.some((i) => i.severity === 'error');

  return (
    <div className="flex flex-col gap-3 p-4 text-xs text-slate-200">
      <h2 className="text-sm font-semibold text-slate-100">Export Reel</h2>

      <label className="flex flex-col gap-1">
        <span className="text-slate-400">Render Preset</span>
        <select
          aria-label="Render preset"
          value={presetId}
          onChange={(e) => setPresetId(e.target.value as RenderPreset['id'])}
          className="rounded border border-slate-700 bg-slate-900 px-2 py-1.5"
        >
          {Object.values(RENDER_PRESETS).map((p) => (
            <option key={p.id} value={p.id}>
              {p.name}
            </option>
          ))}
        </select>
      </label>

      {issues.length > 0 && (
        <div role="alert" className="flex flex-col gap-1 rounded border border-amber-500/40 bg-amber-950/40 p-2">
          {issues.map((issue, idx) => (
            <div
              key={idx}
              className={issue.severity === 'error' ? 'text-rose-300' : 'text-amber-200'}
            >
              [{issue.severity.toUpperCase()}] {issue.message}
            </div>
          ))}
        </div>
      )}

      {progressPercent !== null && (
        <div className="flex flex-col gap-1">
          <div className="flex justify-between text-[11px] text-slate-400">
            <span>Rendering...</span>
            <span>{progressPercent}%</span>
          </div>
          <div className="h-2 w-full overflow-hidden rounded bg-slate-800">
            <div
              style={{ width: `${progressPercent}%` }}
              className="h-full bg-cyan-500 transition-all"
            />
          </div>
        </div>
      )}

      <div className="flex justify-end gap-2">
        {progressPercent !== null && onCancel && (
          <button
            type="button"
            onClick={onCancel}
            className="rounded border border-slate-700 px-3 py-1.5 text-slate-300 hover:bg-slate-800"
          >
            Cancel
          </button>
        )}
        <button
          type="button"
          disabled={hasErrors || progressPercent !== null}
          onClick={() => onStartExport(presetId)}
          className="rounded bg-cyan-700 px-3 py-1.5 font-medium text-white hover:bg-cyan-600 disabled:opacity-40"
        >
          Start Export
        </button>
      </div>
    </div>
  );
}
