"use client";

import { create } from "zustand";

interface SelectionState {
  ids: string[];
  toggle: (id: string) => void;
  set: (ids: string[]) => void;
  clear: () => void;
}

export const useSelectionStore = create<SelectionState>((set) => ({
  ids: [],
  toggle: (id) =>
    set((state) => ({
      ids: state.ids.includes(id) ? state.ids.filter((item) => item !== id) : [...state.ids, id],
    })),
  set: (ids) => set({ ids }),
  clear: () => set((state) => (state.ids.length ? { ids: [] } : state)),
}));
