"use client";

// Source of truth for documents. Each action checks the current member's
// permission, updates state right away, then writes through the repository.
// Permissions are checked here, not only in the UI: a hidden button protects
// nothing. A real API must check them again server-side.
//
// Core actions live in documents-core-slice.ts. Version, status and sharing
// actions have no-op defaults below, a module overrides them with its own slice.
import { create } from "zustand";
import { MODULES } from "@/config/modules";
import { buildIndex } from "@/lib/documents/tree";
import { createSeed } from "@/lib/mock/seed";
import { createSliceContext } from "@/store/documents-context";
import { createCoreActions } from "@/store/documents-core-slice";
import type { DocumentsState, ModuleActions } from "@/store/documents-types";

export type { DocumentsState } from "@/store/documents-types";

const seedEnrichers = () => MODULES.flatMap((def) => def.enrichSeed ?? []);

export const useDocumentsStore = create<DocumentsState>((set, get) => {
  const context = createSliceContext(set, get);

  // Resolved on first use: modules import this store, reading MODULES while it
  // is being created would hit a half-initialised registry.
  let overrides: Partial<ModuleActions> | undefined;
  const slice = () => (overrides ??= Object.assign({}, ...MODULES.map((def) => def.documentsSlice?.(context))));

  const core = createCoreActions(context, {
    get,
    createSeed: () => createSeed(seedEnrichers()),
    load: (nodes, activity) => set({ nodes, index: buildIndex(nodes), activity, hydrated: true }),
  });

  return {
    nodes: [],
    index: buildIndex([]),
    activity: [],
    hydrated: false,
    ...core,
    addVersion: (...args) => slice().addVersion?.(...args),
    restoreVersion: (...args) => slice().restoreVersion?.(...args),
    setStatus: (...args) => slice().setStatus?.(...args) ?? false,
    setShares: (...args) => slice().setShares?.(...args),
  };
});
