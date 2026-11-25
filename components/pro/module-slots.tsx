"use client";

import { createElement } from "react";
import { moduleSlot, type ModuleSlots } from "@/config/modules";
import type { ComponentProps } from "react";
import { ProLockedDialog } from "@/components/pro/pro-locked-dialog";

// Core screens render these. With no module filling the slot they render nothing.

export function StatusBadge(props: ComponentProps<ModuleSlots["statusBadge"]>) {
  const slot = moduleSlot("statusBadge");
  return slot ? createElement(slot, props) : null;
}

export function StatusFilter(props: ComponentProps<ModuleSlots["statusFilter"]>) {
  const slot = moduleSlot("statusFilter");
  return slot ? createElement(slot, props) : null;
}

export function PreviewPanel(props: ComponentProps<ModuleSlots["previewPanel"]>) {
  const slot = moduleSlot("previewPanel");
  return slot ? createElement(slot, props) : null;
}

/** Falls back to the locked card, the share action stays visible without the module. */
export function ShareDialog(props: ComponentProps<ModuleSlots["shareDialog"]>) {
  const slot = moduleSlot("shareDialog");
  return slot ? createElement(slot, props) : <ProLockedDialog feature="sharing" onClose={props.onClose} />;
}
