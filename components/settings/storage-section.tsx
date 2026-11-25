"use client";

import { useMemo } from "react";
import { Button } from "@/components/ui/button";
import { getCategory } from "@/config/file-types";
import { STORAGE_QUOTA_BYTES } from "@/config/upload";
import { useCurrentMember } from "@/hooks/use-current-member";
import { storageUsage } from "@/lib/documents/stats";
import { formatBytes } from "@/lib/format";
import { useDocumentsStore } from "@/store/documents-store";

export function StorageSection() {
  const nodes = useDocumentsStore((state) => state.nodes);
  const { resetDemo, emptyTrash } = useDocumentsStore.getState();
  const { can } = useCurrentMember();
  const usage = useMemo(() => storageUsage(nodes), [nodes]);
  const trashCount = nodes.filter((n) => n.trashedAt).length;

  return (
    <div className="grid gap-4">
      <section className="surface-card p-4">
        <p className="font-display text-xl font-semibold" data-numeric>
          {formatBytes(usage.total)} <span className="text-muted-foreground text-sm font-normal">sur {formatBytes(STORAGE_QUOTA_BYTES)}</span>
        </p>
        <ul className="mt-4 grid gap-2.5">
          {usage.byCategory.map(({ category, bytes }) => (
            <li key={category} className="grid grid-cols-[7rem_1fr_4.5rem] items-center gap-3 text-xs">
              <span>{getCategory(category).plural}</span>
              <span className="bg-muted h-2 overflow-hidden rounded-full"><span className="block h-full rounded-full" style={{ width: `${(bytes / usage.total) * 100}%`, backgroundColor: getCategory(category).chart }} /></span>
              <span className="text-muted-foreground text-right" data-numeric>{formatBytes(bytes)}</span>
            </li>
          ))}
        </ul>
      </section>

      <section className="surface-card flex flex-wrap items-center justify-between gap-3 p-4">
        <div>
          <h2 className="text-sm font-medium">Corbeille</h2>
          <p className="text-muted-foreground text-xs">{trashCount} élément{trashCount > 1 ? "s" : ""} comptent encore dans le quota.</p>
        </div>
        <Button variant="destructive" disabled={!trashCount || !can("empty-trash")} onClick={() => emptyTrash()}>Vider la corbeille</Button>
      </section>

      <section className="surface-card flex flex-wrap items-center justify-between gap-3 p-4">
        <div>
          <h2 className="text-sm font-medium">Données de démonstration</h2>
          <p className="text-muted-foreground text-xs">Rétablit le jeu de documents d&apos;origine et efface vos modifications locales.</p>
        </div>
        <Button variant="outline" onClick={() => void resetDemo()}>Réinitialiser</Button>
      </section>
    </div>
  );
}
