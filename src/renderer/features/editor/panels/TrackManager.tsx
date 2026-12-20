import { useState } from 'react';
import { TRACK_KINDS, type TimelineProject, type TrackKind } from '@shared/timeline/model';
import {
  createTrack,
  deleteTrack,
  reorderTracks,
  toggleTrackFlag,
  validateTrackRules,
} from '@shared/timeline/ops/track';
import { ArrowDown, ArrowUp, Lock, Plus, Trash2, Unlock, Volume2, VolumeX } from 'lucide-react';

interface TrackManagerProps {
  project: TimelineProject;
  onChange: (next: TimelineProject) => void;
}

export function TrackManager({ project, onChange }: TrackManagerProps) {
  const [selectedKind, setSelectedKind] = useState<TrackKind>('video');
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const sortedTracks = [...project.tracks].sort((a, b) => a.order - b.order);
  const issues = validateTrackRules(project);

  return (
    <div className="flex flex-col gap-3 p-3 text-xs text-slate-200">
      <div className="flex items-center gap-2">
        <select
          aria-label="Track kind"
          value={selectedKind}
          onChange={(e) => setSelectedKind(e.target.value as TrackKind)}
          className="flex-1 rounded border border-slate-700 bg-slate-900 px-2 py-1 text-slate-200"
        >
          {TRACK_KINDS.map((kind) => (
            <option key={kind} value={kind}>
              {kind}
            </option>
          ))}
        </select>
        <button
          type="button"
          onClick={() => onChange(createTrack(project, selectedKind))}
          className="inline-flex items-center gap-1 rounded bg-cyan-700 px-2 py-1 font-medium text-white hover:bg-cyan-600"
        >
          <Plus className="h-3.5 w-3.5" />
          Add Track
        </button>
      </div>

      {issues.length > 0 && (
        <div
          role="alert"
          className="rounded border border-amber-500/40 bg-amber-950/40 p-2 text-amber-200"
        >
          {issues.map((issue, i) => (
            <div key={`${issue.trackId}-${i}`}>{issue.message}</div>
          ))}
        </div>
      )}

      {sortedTracks.length === 0 ? (
        <div className="rounded border border-slate-800 bg-slate-900/50 p-4 text-center text-slate-400">
          No tracks yet. Add a track above to begin.
        </div>
      ) : (
        <ul className="flex flex-col gap-1.5">
          {sortedTracks.map((track, idx) => (
            <li
              key={track.id}
              className="flex items-center justify-between rounded border border-slate-800 bg-slate-900 px-2 py-1.5"
            >
              <div className="flex flex-col">
                <span className="font-medium text-slate-100">{track.name}</span>
                <span className="text-[10px] uppercase tracking-wider text-slate-400">
                  {track.kind}
                </span>
              </div>
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  aria-label={`Mute ${track.name}`}
                  onClick={() => onChange(toggleTrackFlag(project, track.id, 'muted'))}
                  className={`rounded p-1 ${track.muted ? 'bg-rose-900/60 text-rose-300' : 'text-slate-400 hover:text-white'}`}
                >
                  {track.muted ? <VolumeX className="h-3.5 w-3.5" /> : <Volume2 className="h-3.5 w-3.5" />}
                </button>
                <button
                  type="button"
                  aria-label={`Solo ${track.name}`}
                  onClick={() => onChange(toggleTrackFlag(project, track.id, 'solo'))}
                  className={`rounded px-1.5 py-0.5 font-bold ${track.solo ? 'bg-amber-600 text-white' : 'text-slate-400 hover:text-white'}`}
                >
                  S
                </button>
                <button
                  type="button"
                  aria-label={`Lock ${track.name}`}
                  onClick={() => onChange(toggleTrackFlag(project, track.id, 'locked'))}
                  className={`rounded p-1 ${track.locked ? 'bg-slate-700 text-amber-300' : 'text-slate-400 hover:text-white'}`}
                >
                  {track.locked ? <Lock className="h-3.5 w-3.5" /> : <Unlock className="h-3.5 w-3.5" />}
                </button>
                <button
                  type="button"
                  aria-label={`Move ${track.name} up`}
                  disabled={idx === 0}
                  onClick={() => onChange(reorderTracks(project, track.id, idx - 1))}
                  className="rounded p-1 text-slate-400 hover:text-white disabled:opacity-30"
                >
                  <ArrowUp className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  aria-label={`Move ${track.name} down`}
                  disabled={idx === sortedTracks.length - 1}
                  onClick={() => onChange(reorderTracks(project, track.id, idx + 1))}
                  className="rounded p-1 text-slate-400 hover:text-white disabled:opacity-30"
                >
                  <ArrowDown className="h-3.5 w-3.5" />
                </button>
                {confirmDeleteId === track.id ? (
                  <button
                    type="button"
                    onClick={() => {
                      onChange(deleteTrack(project, track.id));
                      setConfirmDeleteId(null);
                    }}
                    className="rounded bg-rose-700 px-1.5 py-0.5 text-[10px] font-medium text-white"
                  >
                    Confirm
                  </button>
                ) : (
                  <button
                    type="button"
                    aria-label={`Delete ${track.name}`}
                    onClick={() => setConfirmDeleteId(track.id)}
                    className="rounded p-1 text-slate-400 hover:text-rose-400"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
