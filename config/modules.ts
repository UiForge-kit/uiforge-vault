// Registry of the optional modules. Navigation, settings, preview tabs, store
// slices and seed data all read from here, nothing else lists modules by hand.
// tier: edition the module belongs to. locked: only the placeholder is present.
// Keep module entry points free of imports that reach this file at load time,
// the array below is built eagerly.
import type { ComponentType } from "react";
import type { IconSvgElement } from "@hugeicons/react";
import { MODULE_IDS, type ModuleId } from "@/config/module-ids";
import type { Permission } from "@/config/roles";
import type { FileQuery } from "@/lib/documents/query";
import type { SeedEnricher } from "@/lib/mock/seed";
import type { DocumentsSliceFactory } from "@/store/documents-types";
import type { DocumentNode, DocumentStatus } from "@/types/document";
import { moduleDef as activity } from "@/modules/activity";
import { moduleDef as dashboard } from "@/modules/dashboard";
import { moduleDef as roles } from "@/modules/roles";
import { moduleDef as sharing } from "@/modules/sharing";
import { moduleDef as versions } from "@/modules/versions";
import { moduleDef as workflow } from "@/modules/workflow";

export { MODULE_IDS, type ModuleId };

export type NavGroup = "main" | "workflow";

export interface ModuleNav {
  href: string;
  icon: IconSvgElement;
  group: NavGroup;
  /** Position inside the group, core entries use 20, 30, 40 and 90. */
  order: number;
  requires?: Permission;
  /** Hook returning a counter shown next to the label. */
  useBadge?: () => number | undefined;
}

export interface PreviewTab {
  id: string;
  label: string;
  fileOnly?: boolean;
  Component: ComponentType<{ node: DocumentNode }>;
}

/** Components a module plugs into core screens. A core screen renders nothing when no module fills the slot. */
export interface ModuleSlots {
  statusBadge: ComponentType<{ status: DocumentStatus; className?: string }>;
  statusFilter: ComponentType<{ query: FileQuery; onChange: (patch: Partial<FileQuery>) => void }>;
  /** Rendered above the preview tabs. */
  previewPanel: ComponentType<{ node: DocumentNode }>;
  shareDialog: ComponentType<{ id: string; onClose: () => void }>;
}

export interface ModuleDef {
  id: ModuleId;
  tier: "free" | "pro";
  locked?: boolean;
  label: string;
  nav?: ModuleNav;
  settings?: { id: string; label: string; Component: ComponentType };
  previewTabs?: PreviewTab[];
  slots?: Partial<ModuleSlots>;
  documentsSlice?: DocumentsSliceFactory;
  enrichSeed?: SeedEnricher;
}

export const MODULES: readonly ModuleDef[] = [workflow, versions, sharing, roles, activity, dashboard];

export function moduleSlot<K extends keyof ModuleSlots>(key: K): ModuleSlots[K] | undefined {
  for (const def of MODULES) {
    const slot = def.slots?.[key];
    if (slot) return slot as ModuleSlots[K];
  }
  return undefined;
}
