"use client";

import { useMemo, useState } from "react";
import { Folder01Icon, FolderOpenIcon } from "@hugeicons/core-free-icons";
import { Icon } from "@/components/icon";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { canMoveInto, liveChildren, type TreeIndex } from "@/lib/documents/tree";
import { cn } from "@/lib/utils";
import { useDocumentsStore } from "@/store/documents-store";
import { useSelectionStore } from "@/store/selection-store";

interface Row {
  id: string | null;
  name: string;
  depth: number;
}

function folderRows(index: TreeIndex): Row[] {
  const rows: Row[] = [{ id: null, name: "Racine de l'espace", depth: 0 }];
  const walk = (parentId: string | null, depth: number) => {
    for (const node of liveChildren(index, parentId)) {
      if (node.kind !== "folder") continue;
      rows.push({ id: node.id, name: node.name, depth });
      walk(node.id, depth + 1);
    }
  };
  walk(null, 1);
  return rows;
}

export function MoveDialog({ ids, onClose }: { ids: string[]; onClose: () => void }) {
  const index = useDocumentsStore((state) => state.index);
  const move = useDocumentsStore((state) => state.move);
  const rows = useMemo(() => folderRows(index), [index]);
  const [target, setTarget] = useState<string | null | undefined>(undefined);

  const valid = (row: Row) => ids.every((id) => canMoveInto(index, id, row.id) && index.byId.get(id)?.parentId !== row.id);

  const submit = () => {
    if (target === undefined) return;
    move(ids, target);
    useSelectionStore.getState().clear();
    onClose();
  };

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Déplacer {ids.length > 1 ? `${ids.length} éléments` : "l'élément"}</DialogTitle>
          <DialogDescription>Choisissez le dossier de destination.</DialogDescription>
        </DialogHeader>

        <ul role="listbox" aria-label="Dossiers" className="scrollbar-slim border-border max-h-72 overflow-y-auto rounded-lg border p-1">
          {rows.map((row) => {
            const enabled = valid(row);
            const selected = target === row.id;
            return (
              <li key={row.id ?? "root"} role="option" aria-selected={selected} aria-disabled={!enabled}>
                <button
                  type="button"
                  disabled={!enabled}
                  onClick={() => setTarget(row.id)}
                  style={{ paddingLeft: `${0.5 + row.depth * 1}rem` }}
                  className={cn(
                    "flex h-8 w-full items-center gap-2 rounded-md pr-2 text-left text-sm transition-colors disabled:cursor-not-allowed disabled:opacity-40",
                    selected ? "bg-brand-subtle text-foreground font-medium" : "hover:bg-muted",
                  )}
                >
                  <Icon icon={selected ? FolderOpenIcon : Folder01Icon} size={16} className="text-muted-foreground" />
                  <span className="truncate">{row.name}</span>
                </button>
              </li>
            );
          })}
        </ul>

        <DialogFooter>
          <Button variant="outline" onClick={onClose}>Annuler</Button>
          <Button disabled={target === undefined} onClick={submit}>Déplacer ici</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
