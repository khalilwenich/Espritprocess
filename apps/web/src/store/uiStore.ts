import { create } from 'zustand';

interface UIState {
  sidebarOpen: boolean;
  aiChatOpen: boolean;
  commandOpen: boolean;
  darkMode: boolean;
  setSidebarOpen: (open: boolean) => void;
  toggleSidebar: () => void;
  setAiChatOpen: (open: boolean) => void;
  toggleAiChat: () => void;
  setCommandOpen: (open: boolean) => void;
  toggleDarkMode: () => void;
}

export const useUIStore = create<UIState>((set) => ({
  sidebarOpen: true,
  aiChatOpen: false,
  commandOpen: false,
  darkMode: false,

  setSidebarOpen: (open) => set({ sidebarOpen: open }),
  toggleSidebar: () => set((s) => ({ sidebarOpen: !s.sidebarOpen })),
  setAiChatOpen: (open) => set({ aiChatOpen: open }),
  toggleAiChat: () => set((s) => ({ aiChatOpen: !s.aiChatOpen })),
  setCommandOpen: (open) => set({ commandOpen: open }),
  toggleDarkMode: () => set((s) => {
    const next = !s.darkMode;
    document.documentElement.classList.toggle('dark', next);
    return { darkMode: next };
  }),
}));
