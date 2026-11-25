"use client";

import { useMemo } from "react";
import Link from "next/link";
import { STORAGE_QUOTA_BYTES } from "@/config/upload";
import { storageUsage } from "@/lib/documents/stats";
import { formatBytes } from "@/lib/format";
import { cn } from "@/lib/utils";
import { useDocumentsStore } from "@/store/documents-store";

export function StorageMeter() {
  const nodes = useDocumentsStore((state) => state.nodes);
  const { total } = useMemo(() => storageUsage(nodes), [nodes]);
  const ratio = Math.min(1, total / STORAGE_QUOTA_BYTES);
  const critical = ratio > 0.9;

  return (
    <Link
      href="/settings?section=stockage"
      className="border-border bg-surface hover:border-border-strong flex items-center gap-3 rounded-xl border p-2.5 transition-colors"
    >
      <span
        role="progressbar"
        aria-label="Stockage utilisé"
        aria-valuenow={Math.round(ratio * 100)}
        aria-valuemin={0}
        aria-valuemax={100}
        className="relative grid size-10 shrink-0 place-items-center rounded-full"
        style={{
          background: `conic-gradient(${critical ? "var(--destructive)" : "var(--brand)"} ${ratio * 360}deg, var(--muted) 0)`,
        }}
      >
        <span className="bg-surface text-muted-foreground absolute inset-[3px] grid place-items-center rounded-full text-[0.625rem] font-semibold" data-numeric>
          {Math.round(ratio * 100)}%
        </span>
      </span>
      <span className="min-w-0">
        <span className="block text-[0.8125rem] leading-tight font-medium">Stockage</span>
        <span className={cn("text-muted-foreground block truncate text-[0.6875rem] leading-tight")} data-numeric>
          {formatBytes(total)} sur {formatBytes(STORAGE_QUOTA_BYTES)}
        </span>
      </span>
    </Link>
  );
}
