"use client";

import { StarIcon } from "@hugeicons/core-free-icons";
import { FileIcon } from "@/components/files/file-icon";
import { sizeLabel, TagList } from "@/components/files/file-meta";
import { NodeMenu } from "@/components/files/node-menu";
import { Icon } from "@/components/icon";
import { StatusBadge } from "@/components/pro/module-slots";
import { Checkbox } from "@/components/ui/checkbox";
import { useNodeActions } from "@/hooks/use-node-actions";
import { useNodeDnd } from "@/hooks/use-node-dnd";
import { formatRelative } from "@/lib/date";
import { cn } from "@/lib/utils";
import { useSelectionStore } from "@/store/selection-store";
import type { DocumentNode } from "@/types/document";

export function FileGrid({ nodes }: { nodes: DocumentNode[] }) {
  const { ids, toggle } = useSelectionStore();
  const actions = useNodeActions();
  const dnd = useNodeDnd();

  return (
    <ul className="grid grid-cols-[repeat(auto-fill,minmax(13rem,1fr))] gap-3">
      {nodes.map((node) => {
        const selected = ids.includes(node.id);
        return (
          <li
            key={node.id}
            {...dnd.dragProps(node)}
            {...dnd.dropProps(node)}
            className={cn(
              "surface-card group/card relative flex flex-col gap-3 p-3 transition-colors",
              selected ? "border-brand bg-brand-subtle/50" : "hover:border-border-strong",
              dnd.overId === node.id && "border-brand ring-brand ring-1",
            )}
          >
            <div className="flex items-start justify-between">
              <Checkbox
                aria-label={`Sélectionner ${node.name}`}
                checked={selected}
                onChange={() => toggle(node.id)}
                className={cn(!selected && "opacity-0 group-hover/card:opacity-100 focus-visible:opacity-100")}
              />
              <NodeMenu node={node} className="-mt-1 -mr-1" />
            </div>

            <button type="button" onClick={() => actions.open(node)} className="flex flex-col items-start gap-3 text-left">
              <FileIcon node={node} size="lg" />
              <span className="w-full min-w-0">
                <span className="flex items-center gap-1.5">
                  <span className="truncate text-sm font-medium">{node.name}</span>
                  {node.starred && <Icon icon={StarIcon} size={12} className="text-warning shrink-0 fill-current" />}
                </span>
                <span className="text-muted-foreground block text-xs" data-numeric>
                  {formatRelative(node.updatedAt)} · {sizeLabel(node)}
                </span>
              </span>
            </button>

            <div className="mt-auto flex min-h-5 items-center justify-between gap-2">
              {node.kind === "file" ? <StatusBadge status={node.status} /> : <span />}
              <TagList tags={node.tags} max={1} />
            </div>
          </li>
        );
      })}
    </ul>
  );
}
