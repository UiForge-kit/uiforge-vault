"use client";

import { useMemo } from "react";
import { CheckmarkCircle02Icon, CloudUploadIcon } from "@hugeicons/core-free-icons";
import { Icon } from "@/components/icon";
import { useUIStore } from "@/store/ui-store";
import { useUploadStore } from "@/store/upload-store";

export function UploadTray() {
  const items = useUploadStore((state) => state.items);
  const dialog = useUIStore((state) => state.dialog);
  const openDialog = useUIStore((state) => state.openDialog);

  const summary = useMemo(() => {
    const active = items.filter((item) => item.status === "queued" || item.status === "uploading" || item.status === "paused");
    const progress = active.length ? active.reduce((sum, item) => sum + item.progress, 0) / active.length : 1;
    return { active: active.length, progress, total: items.length };
  }, [items]);

  if (!summary.total || dialog?.type === "upload") return null;

  return (
    <button
      type="button"
      onClick={() => openDialog({ type: "upload", parentId: null })}
      className="bg-popover ring-foreground/10 shadow-pop fixed right-4 bottom-4 z-40 flex w-64 items-center gap-3 rounded-2xl p-3 text-left ring-1"
    >
      <Icon icon={summary.active ? CloudUploadIcon : CheckmarkCircle02Icon} size={20} className={summary.active ? "text-brand" : "text-success"} />
      <span className="min-w-0 flex-1">
        <span className="block text-[0.8125rem] font-medium">
          {summary.active ? `${summary.active} envoi${summary.active > 1 ? "s" : ""} en cours` : "Envois terminés"}
        </span>
        <span className="bg-muted mt-1.5 block h-1 overflow-hidden rounded-full">
          <span className="bg-brand block h-full rounded-full transition-[width]" style={{ width: `${summary.progress * 100}%` }} />
        </span>
      </span>
    </button>
  );
}
