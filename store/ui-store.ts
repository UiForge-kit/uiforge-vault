"use client";

import { create } from "zustand";

export type DialogState =
  | { type: "upload"; parentId: string | null }
  | { type: "new-folder"; parentId: string | null }
  | { type: "rename"; id: string }
  | { type: "move"; ids: string[] }
  | { type: "share"; id: string }
  | { type: "delete"; ids: string[] };

interface UIState {
  mobileNavOpen: boolean;
  sidebarCollapsed: boolean;
  commandOpen: boolean;
  dialog: DialogState | null;
  previewId: string | null;
  setMobileNav: (open: boolean) => void;
  toggleSidebar: () => void;
  setCommandOpen: (open: boolean) => void;
  openDialog: (dialog: DialogState) => void;
  closeDialog: () => void;
  setPreview: (id: string | null) => void;
}

export const useUIStore = create<UIState>((set) => ({
  mobileNavOpen: false,
  sidebarCollapsed: false,
  commandOpen: false,
  dialog: null,
  previewId: null,
  setMobileNav: (mobileNavOpen) => set({ mobileNavOpen }),
  toggleSidebar: () => set((state) => ({ sidebarCollapsed: !state.sidebarCollapsed })),
  setCommandOpen: (commandOpen) => set({ commandOpen }),
  openDialog: (dialog) => set({ dialog }),
  closeDialog: () => set({ dialog: null }),
  setPreview: (previewId) => set({ previewId }),
}));
