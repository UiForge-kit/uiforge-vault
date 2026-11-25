"use client";

import { Cancel01Icon, CheckmarkCircle02Icon, PauseIcon, PlayIcon, RefreshIcon } from "@hugeicons/core-free-icons";
import { TypeTile } from "@/components/files/file-icon";
import { Icon } from "@/components/icon";
import { Button } from "@/components/ui/button";
import { categoryOf } from "@/config/file-types";
import { formatBytes } from "@/lib/format";
import { cn } from "@/lib/utils";
import { useUploadStore, type UploadItem as Item, type UploadStatus } from "@/store/upload-store";

const LABELS: Record<UploadStatus, string> = {
  queued: "En attente",
  uploading: "Envoi",
  paused: "En pause",
  done: "Terminé",
  error: "Échec",
};

export function UploadItemRow({ item }: { item: Item }) {
  const { pause, resume, cancel, retry } = useUploadStore();
  const percent = Math.round(item.progress * 100);
  const sent = formatBytes(item.file.size * item.progress);

  return (
    <li className="surface-card flex items-center gap-3 overflow-hidden p-3">
      <TypeTile type={categoryOf(item.file.name)} />
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-medium">{item.file.name}</p>
        <p className={cn("flex items-center gap-1.5 text-xs", item.status === "error" ? "text-destructive" : "text-muted-foreground")} data-numeric>
          {item.status === "done" && <Icon icon={CheckmarkCircle02Icon} size={13} className="text-success" />}
          {LABELS[item.status]}
          {item.status === "error" && item.error ? ` · ${item.error}` : ""}
          {item.status !== "done" && item.status !== "error" && ` · ${percent} % · ${sent} sur ${formatBytes(item.file.size)}`}
          {item.status === "done" && ` · ${formatBytes(item.file.size)}`}
        </p>
        {item.status !== "done" && item.status !== "error" && (
          <div
            role="progressbar"
            aria-label={`Envoi de ${item.file.name}`}
            aria-valuenow={percent}
            aria-valuemin={0}
            aria-valuemax={100}
            className="bg-muted mt-2 h-1.5 overflow-hidden rounded-full"
          >
            <div
              className={cn("h-full rounded-full transition-[width] duration-150", item.status === "paused" ? "bg-muted-foreground" : "bg-brand")}
              style={{ width: `${percent}%` }}
            />
          </div>
        )}
      </div>

      <div className="flex shrink-0 items-center gap-0.5">
        {item.status === "uploading" && (
          <Button variant="ghost" size="icon-sm" aria-label="Mettre en pause" onClick={() => pause(item.id)}>
            <Icon icon={PauseIcon} size={15} />
          </Button>
        )}
        {item.status === "paused" && (
          <Button variant="ghost" size="icon-sm" aria-label="Reprendre" onClick={() => resume(item.id)}>
            <Icon icon={PlayIcon} size={15} />
          </Button>
        )}
        {item.status === "error" && (
          <Button variant="ghost" size="icon-sm" aria-label="Réessayer" onClick={() => retry(item.id)}>
            <Icon icon={RefreshIcon} size={15} />
          </Button>
        )}
        {item.status !== "done" && (
          <Button variant="ghost" size="icon-sm" aria-label="Annuler l'envoi" onClick={() => cancel(item.id)}>
            <Icon icon={Cancel01Icon} size={15} />
          </Button>
        )}
      </div>
    </li>
  );
}
