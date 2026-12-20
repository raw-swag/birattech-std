import { create } from 'zustand';
import type { TimelineProject } from '@shared/timeline/model';

interface EditorState {
  project: TimelineProject | null;
  currentFrame: number;
  playing: boolean;
  loop: boolean;
  safeAreaVisible: boolean;
  setProject: (project: TimelineProject | null) => void;
  setFrame: (frame: number) => void;
  setPlaying: (playing: boolean) => void;
  toggleLoop: () => void;
  toggleSafeArea: () => void;
}

export const useEditorStore = create<EditorState>((set) => ({
  project: null,
  currentFrame: 0,
  playing: false,
  loop: false,
  safeAreaVisible: true,
  setProject: (project) => set({ project, currentFrame: 0, playing: false }),
  setFrame: (frame) => set({ currentFrame: Math.max(0, Math.floor(frame)) }),
  setPlaying: (playing) => set({ playing }),
  toggleLoop: () => set((s) => ({ loop: !s.loop })),
  toggleSafeArea: () => set((s) => ({ safeAreaVisible: !s.safeAreaVisible })),
}));
