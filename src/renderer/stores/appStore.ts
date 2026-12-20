import { create } from 'zustand';
import { devtools } from 'zustand/middleware';

export interface AppUiState {
  railCollapsed: boolean;
  setRailCollapsed: (collapsed: boolean) => void;
  toggleRail: () => void;
}

export const useAppStore = create<AppUiState>()(
  devtools(
    (set) => ({
      railCollapsed: false,
      setRailCollapsed: (collapsed) => set({ railCollapsed: collapsed }, false, 'setRailCollapsed'),
      toggleRail: () =>
        set((state) => ({ railCollapsed: !state.railCollapsed }), false, 'toggleRail'),
    }),
    { name: 'BiratechAppStore', enabled: import.meta.env.DEV },
  ),
);
