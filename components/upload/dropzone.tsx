"use client";

import { useRef, useState } from "react";
import { CloudUploadIcon } from "@hugeicons/core-free-icons";
import { Icon } from "@/components/icon";
import { UPLOAD_LIMITS } from "@/config/upload";
import { formatBytes } from "@/lib/format";
import { cn } from "@/lib/utils";

export function Dropzone({ onFiles, className }: { onFiles: (files: File[]) => void; className?: string }) {
  const input = useRef<HTMLInputElement>(null);
  const [over, setOver] = useState(false);

  return (
    <div
      role="button"
      tabIndex={0}
      onClick={() => input.current?.click()}
      onKeyDown={(event) => (event.key === "Enter" || event.key === " ") && (event.preventDefault(), input.current?.click())}
      onDragOver={(event) => {
        event.preventDefault();
        setOver(true);
      }}
      onDragLeave={() => setOver(false)}
      onDrop={(event) => {
        event.preventDefault();
        setOver(false);
        onFiles([...event.dataTransfer.files]);
      }}
      className={cn(
        "flex cursor-pointer items-center gap-4 rounded-xl border-2 border-dashed p-5 transition-colors outline-none focus-visible:ring-3 focus-visible:ring-ring/50",
        over ? "border-brand bg-brand-subtle" : "border-border-strong bg-muted/40 hover:bg-muted/70",
        className,
      )}
    >
      <span className="bg-surface text-muted-foreground shadow-card grid size-12 shrink-0 place-items-center rounded-xl">
        <Icon icon={CloudUploadIcon} size={22} />
      </span>
      <div className="min-w-0 text-sm">
        <p className="font-medium">
          Glissez vos fichiers ou <span className="text-brand underline underline-offset-2">parcourez</span>
        </p>
        <p className="text-muted-foreground text-xs">
          {formatBytes(UPLOAD_LIMITS.maxFileSize)} maximum par fichier, {UPLOAD_LIMITS.maxFilesPerBatch} fichiers par envoi.
        </p>
      </div>
      <input
        ref={input}
        type="file"
        multiple
        hidden
        onChange={(event) => {
          onFiles([...(event.target.files ?? [])]);
          event.target.value = "";
        }}
      />
    </div>
  );
}
