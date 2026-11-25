"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { CloudUploadIcon } from "@hugeicons/core-free-icons";
import { Icon } from "@/components/icon";
import { useCurrentFolderId } from "@/hooks/use-current-folder";
import { can } from "@/lib/documents/permissions";
import { getMember } from "@/lib/mock/members";
import { usePreferencesStore } from "@/store/preferences-store";
import { useUploadStore } from "@/store/upload-store";

const hasFiles = (event: DragEvent) => event.dataTransfer?.types.includes("Files") ?? false;

export function DropOverlay() {
  const [active, setActive] = useState(false);
  const folderId = useCurrentFolderId();
  const pathname = usePathname();
  const targetFolder = pathname.startsWith("/files") ? folderId : null;

  useEffect(() => {
    // counter, because dragleave fires for every child element and would flicker
    let depth = 0;
    const allowed = () => can(getMember(usePreferencesStore.getState().currentMemberId).role, "upload");

    const enter = (event: DragEvent) => {
      if (!hasFiles(event) || !allowed()) return;
      event.preventDefault();
      depth += 1;
      setActive(true);
    };
    const over = (event: DragEvent) => hasFiles(event) && event.preventDefault();
    const leave = () => {
      depth = Math.max(0, depth - 1);
      if (depth === 0) setActive(false);
    };
    const drop = (event: DragEvent) => {
      if (!hasFiles(event)) return;
      event.preventDefault();
      depth = 0;
      setActive(false);
      if (allowed()) useUploadStore.getState().enqueue([...(event.dataTransfer?.files ?? [])], targetFolder);
    };

    window.addEventListener("dragenter", enter);
    window.addEventListener("dragover", over);
    window.addEventListener("dragleave", leave);
    window.addEventListener("drop", drop);
    return () => {
      window.removeEventListener("dragenter", enter);
      window.removeEventListener("dragover", over);
      window.removeEventListener("dragleave", leave);
      window.removeEventListener("drop", drop);
    };
  }, [targetFolder]);

  if (!active) return null;
  return (
    <div className="bg-background/80 pointer-events-none fixed inset-0 z-[60] grid place-items-center backdrop-blur-sm" role="status">
      <div className="border-brand bg-brand-subtle flex flex-col items-center gap-3 rounded-3xl border-2 border-dashed px-14 py-12">
        <Icon icon={CloudUploadIcon} size={36} className="text-brand" />
        <p className="text-base font-medium">Déposez pour téléverser</p>
      </div>
    </div>
  );
}
