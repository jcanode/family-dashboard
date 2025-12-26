import { create } from 'zustand';

interface AppState {
  // Settings
  location: string;
  setLocation: (location: string) => void;

  // UI State
  sidebarOpen: boolean;
  toggleSidebar: () => void;
  setSidebarOpen: (open: boolean) => void;

  // Loading states
  isLoading: boolean;
  setLoading: (loading: boolean) => void;
}

export const useAppStore = create<AppState>((set) => ({
  // Settings
  location: localStorage.getItem('location') || 'New York, NY',
  setLocation: (location) => {
    localStorage.setItem('location', location);
    set({ location });
  },

  // UI State
  sidebarOpen: false,
  toggleSidebar: () => set((state) => ({ sidebarOpen: !state.sidebarOpen })),
  setSidebarOpen: (open) => set({ sidebarOpen: open }),

  // Loading states
  isLoading: false,
  setLoading: (loading) => set({ isLoading: loading }),
}));
