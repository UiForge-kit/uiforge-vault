"use client";

import { ArrowDown01Icon, StarIcon } from "@hugeicons/core-free-icons";
import { FileIcon } from "@/components/files/file-icon";
import { OwnerCell, sizeLabel, TagList } from "@/components/files/file-meta";
import { NodeMenu } from "@/components/files/node-menu";
import { Icon } from "@/components/icon";
import { StatusBadge } from "@/components/pro/module-slots";
import { moduleSlot } from "@/config/modules";
import { Checkbox } from "@/components/ui/checkbox";
import { useNodeActions } from "@/hooks/use-node-actions";
import { useNodeDnd } from "@/hooks/use-node-dnd";
import type { SortDirection, SortKey } from "@/lib/documents/query";
import { formatRelative } from "@/lib/date";
import { cn } from "@/lib/utils";
import { useSelectionStore } from "@/store/selection-store";
import type { DocumentNode } from "@/types/document";

const GRID_WITH_STATUS =
  "grid items-center gap-3 grid-cols-[1.25rem_minmax(0,1fr)_2rem] md:grid-cols-[1.25rem_minmax(0,1fr)_6.5rem_2rem] lg:grid-cols-[1.25rem_minmax(0,1fr)_6.5rem_9rem_6.5rem_5rem_2rem]";
// Without a status badge the column goes away entirely.
const GRID_PLAIN =
  "grid items-center gap-3 grid-cols-[1.25rem_minmax(0,1fr)_2rem] lg:grid-cols-[1.25rem_minmax(0,1fr)_9rem_6.5rem_5rem_2rem]";

interface FileListProps {
  nodes: DocumentNode[];
  sortKey: SortKey;
  sortDirection: SortDirection;
  onSort: (key: SortKey) => void;
}

export function FileList({ nodes, sortKey, sortDirection, onSort }: FileListProps) {
  const { ids, toggle, set } = useSelectionStore();
  const actions = useNodeActions();
  const dnd = useNodeDnd();
  const withStatus = !!moduleSlot("statusBadge");
  const grid = withStatus ? GRID_WITH_STATUS : GRID_PLAIN;

  const allSelected = nodes.length > 0 && nodes.every((node) => ids.includes(node.id));
  const someSelected = ids.length > 0 && !allSelected;

  const header = (key: SortKey, label: string, className?: string) => (
    <button
      type="button"
      onClick={() => onSort(key)}
      className={cn("hover:text-foreground flex items-center gap-1 text-left", className)}
    >
      {label}
      {sortKey === key && (
        <Icon icon={ArrowDown01Icon} size={12} className={cn(sortDirection === "asc" && "rotate-180")} />
      )}
    </button>
  );

  return (
    <div role="table" aria-label="Liste des documents" className="surface-card overflow-hidden">
      <div role="row" className={cn(grid, "bg-muted/50 border-border text-muted-foreground border-b px-3 py-2 text-xs font-medium")}>
        <Checkbox
          aria-label="Tout sélectionner"
          checked={allSelected}
          ref={(input) => {
            if (input) input.indeterminate = someSelected;
          }}
          onChange={() => set(allSelected ? [] : nodes.map((node) => node.id))}
        />
        {header("name", "Nom")}
        {withStatus && <span className="hidden md:block">Statut</span>}
        <span className="hidden lg:block">Propriétaire</span>
        {header("updatedAt", "Modifié", "hidden lg:flex")}
        {header("size", "Taille", "hidden lg:flex")}
        <span />
      </div>

      <ul>
        {nodes.map((node) => {
          const selected = ids.includes(node.id);
          return (
            <li
              key={node.id}
              role="row"
              {...dnd.dragProps(node)}
              {...dnd.dropProps(node)}
              className={cn(
                grid,
                "border-border group/row border-b px-3 py-2 transition-colors last:border-b-0",
                selected ? "bg-brand-subtle/60" : "hover:bg-muted/40",
                dnd.overId === node.id && "bg-brand-subtle ring-brand ring-1 ring-inset",
              )}
            >
              <Checkbox aria-label={`Sélectionner ${node.name}`} checked={selected} onChange={() => toggle(node.id)} />

              <button type="button" onClick={() => actions.open(node)} className="flex min-w-0 items-center gap-3 text-left">
                <FileIcon node={node} size="sm" />
                <span className="min-w-0">
                  <span className="flex items-center gap-1.5">
                    <span className="truncate text-sm font-medium">{node.name}</span>
                    {node.starred && <Icon icon={StarIcon} size={12} className="text-warning shrink-0 fill-current" />}
                  </span>
                  <span className="text-muted-foreground flex items-center gap-2 text-xs lg:hidden">
                    {formatRelative(node.updatedAt)} · {sizeLabel(node)}
                  </span>
                  <span className="hidden lg:block">
                    <TagList tags={node.tags} />
                  </span>
                </span>
              </button>

              {withStatus && (
                <span className="hidden md:block">{node.kind === "file" && <StatusBadge status={node.status} />}</span>
              )}
              <span className="hidden min-w-0 lg:block">
                <OwnerCell ownerId={node.ownerId} />
              </span>
              <span className="text-muted-foreground hidden text-xs lg:block" data-numeric>
                {formatRelative(node.updatedAt)}
              </span>
              <span className="text-muted-foreground hidden text-xs lg:block" data-numeric>
                {sizeLabel(node)}
              </span>
              <NodeMenu node={node} />
            </li>
          );
        })}
      </ul>
    </div>
  );
}
