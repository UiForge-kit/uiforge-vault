"use client";

import { useEffect } from "react";
import { DialogHost } from "@/components/dialogs/dialog-host";
import { PreviewSheet } from "@/components/preview/preview-sheet";
import { ShortcutListener } from "@/components/providers/shortcut-listener";
import { CommandSearch } from "@/components/search/command-search";
import { TooltipProvider } from "@/components/ui/tooltip";
import { DropOverlay } from "@/components/upload/drop-overlay";
import { UploadTray } from "@/components/upload/upload-tray";
import { useDocumentsStore } from "@/store/documents-store";
import { usePreferencesStore } from "@/store/preferences-store";
import { useThemeStore } from "@/store/theme-store";

export function AppProviders({ children }: { children: React.ReactNode }) {
  const fontFamily = usePreferencesStore((state) => state.fontFamily);

  useEffect(() => {
    useThemeStore.getState().hydrate();
    usePreferencesStore.getState().hydrate();
    void useDocumentsStore.getState().hydrate();
  }, []);

  // the anti-flash script already sets the attribute on load, this only covers changes from settings
  useEffect(() => {
    const root = document.documentElement;
    if (fontFamily === "auto") root.removeAttribute("data-font");
    else root.dataset.font = fontFamily;
  }, [fontFamily]);

  return (
    <TooltipProvider delay={300}>
      <ShortcutListener />
      <CommandSearch />
      <DialogHost />
      <PreviewSheet />
      <UploadTray />
      <DropOverlay />
      {children}
    </TooltipProvider>
  );
}
