"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useSelectionStore } from "@/store/selection-store";
import { useThemeStore } from "@/store/theme-store";
import { useUIStore } from "@/store/ui-store";

// single listener at the root: priority order stays readable and there is one
// place to check that a combo is free
export function ShortcutListener() {
  const router = useRouter();

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      const ui = useUIStore.getState();

      if (event.key === "Escape" && !ui.dialog && !ui.commandOpen) {
        useSelectionStore.getState().clear();
        return;
      }
      if (!(event.metaKey || event.ctrlKey)) return;
      const key = event.key.toLowerCase();

      const run = (action: () => void) => {
        event.preventDefault();
        action();
      };

      if (key === "k") return run(() => ui.setCommandOpen(true));
      if (key === "u") return run(() => ui.openDialog({ type: "upload", parentId: null }));
      if (key === "n" && event.shiftKey) return run(() => ui.openDialog({ type: "new-folder", parentId: null }));
      if (key === "b") return run(ui.toggleSidebar);
      if (key === "l" && event.shiftKey) return run(() => useThemeStore.getState().toggleScheme());
      if (key === ",") return run(() => router.push("/settings"));
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [router]);

  return null;
}
