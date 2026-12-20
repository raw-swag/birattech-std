import { create } from 'zustand';

interface AssetLibraryState {
  selectedIds: string[];
  activeId: string | null;
  showTrash: boolean;
  setActiveId: (id: string | null) => void;
  toggleSelected: (id: string) => void;
  clearSelection: () => void;
  setShowTrash: (show: boolean) => void;
}

export const useAssetLibraryStore = create<AssetLibraryState>((set) => ({
  selectedIds: [],
  activeId: null,
  showTrash: false,
  setActiveId: (id) => set({ activeId: id }),
  toggleSelected: (id) =>
    set((s) => ({
      selectedIds: s.selectedIds.includes(id)
        ? s.selectedIds.filter((x) => x !== id)
        : [...s.selectedIds, id],
    })),
  clearSelection: () => set({ selectedIds: [] }),
  setShowTrash: (show) => set({ showTrash: show, activeId: null, selectedIds: [] }),
}));
