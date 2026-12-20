import type { TimelineProject } from '@shared/timeline/model';

interface RecoveryModalProps {
  open: boolean;
  projectName: string;
  savedUpdatedAt: string;
  autosaveUpdatedAt: string;
  rawProject: TimelineProject;
  onRestoreAutosave: () => void;
  onKeepSaved: () => void;
  onExportRawJson: (json: string) => void;
}

export function RecoveryModal({
  open,
  projectName,
  savedUpdatedAt,
  autosaveUpdatedAt,
  rawProject,
  onRestoreAutosave,
  onKeepSaved,
  onExportRawJson,
}: RecoveryModalProps) {
  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Project recovery"
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-4"
    >
      <div className="w-full max-w-md rounded-lg border border-slate-700 bg-slate-900 p-5 text-slate-100 shadow-xl">
        <h2 className="text-base font-semibold">Recover Unsaved Changes?</h2>
        <p className="mt-1 text-xs text-slate-300">
          An autosave snapshot was found for <strong>{projectName}</strong>.
        </p>
        <div className="mt-3 rounded border border-slate-800 bg-slate-950 p-3 text-xs text-slate-300">
          <div>Saved version: {savedUpdatedAt}</div>
          <div>Autosave snapshot: {autosaveUpdatedAt}</div>
        </div>
        <div className="mt-4 flex flex-wrap justify-end gap-2 text-xs">
          <button
            type="button"
            onClick={() => onExportRawJson(JSON.stringify(rawProject, null, 2))}
            className="rounded border border-slate-700 px-3 py-1.5 text-slate-300 hover:bg-slate-800"
          >
            Export Raw JSON
          </button>
          <button
            type="button"
            onClick={onKeepSaved}
            className="rounded border border-slate-700 px-3 py-1.5 text-slate-200 hover:bg-slate-800"
          >
            Keep Saved
          </button>
          <button
            type="button"
            onClick={onRestoreAutosave}
            className="rounded bg-cyan-700 px-3 py-1.5 font-medium text-white hover:bg-cyan-600"
          >
            Restore Autosave
          </button>
        </div>
      </div>
    </div>
  );
}
