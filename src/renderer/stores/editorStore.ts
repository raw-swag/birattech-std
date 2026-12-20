import { create } from 'zustand';
import { TimelineHistory } from '@shared/timeline/history';
import type { TimelineProject } from '@shared/timeline/model';
import type { TimelineOp } from '@shared/timeline/ops';
import { clampZoom } from '../features/editor/engine/projectAdapter';

const history = new TimelineHistory();

interface EditorState {
  project: TimelineProject | null;
  currentFrame: number;
  playing: boolean;
  loop: boolean;
  safeAreaVisible: boolean;
  pxPerFrame: number;
  selectedClipIds: string[];
  setProject: (project: TimelineProject | null) => void;
  setFrame: (frame: number) => void;
  setPlaying: (playing: boolean) => void;
  toggleLoop: () => void;
  toggleSafeArea: () => void;
  setZoom: (pxPerFrame: number) => void;
  selectClip: (id: string, multi?: boolean) => void;
  dispatchOp: (op: TimelineOp, coalesceKey?: string) => void;
  undo: () => void;
  redo: () => void;
}

export const useEditorStore = create<EditorState>((set) => ({
  project: null,
  currentFrame: 0,
  playing: false,
  loop: false,
  safeAreaVisible: true,
  pxPerFrame: 2,
  selectedClipIds: [],
  setProject: (project) => set({ project, currentFrame: 0, playing: false, selectedClipIds: [] }),
  setFrame: (frame) => set({ currentFrame: Math.max(0, Math.floor(frame)) }),
  setPlaying: (playing) => set({ playing }),
  toggleLoop: () => set((s) => ({ loop: !s.loop })),
  toggleSafeArea: () => set((s) => ({ safeAreaVisible: !s.safeAreaVisible })),
  setZoom: (pxPerFrame) => set({ pxPerFrame: clampZoom(pxPerFrame) }),
  selectClip: (id, multi = false) =>
    set((s) => ({
      selectedClipIds: multi
        ? s.selectedClipIds.includes(id)
          ? s.selectedClipIds.filter((x) => x !== id)
          : [...s.selectedClipIds, id]
        : [id],
    })),
  dispatchOp: (op, coalesceKey) =>
    set((s) => {
      if (!s.project) return s;
      return { project: history.execute(s.project, op, coalesceKey) };
    }),
  undo: () =>
    set((s) => {
      if (!s.project) return s;
      return { project: history.undo(s.project) };
    }),
  redo: () =>
    set((s) => {
      if (!s.project) return s;
      return { project: history.redo(s.project) };
    }),
}));
