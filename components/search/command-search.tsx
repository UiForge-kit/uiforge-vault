"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Search01Icon } from "@hugeicons/core-free-icons";
import { FileIcon } from "@/components/files/file-icon";
import { Icon } from "@/components/icon";
import { StatusBadge } from "@/components/pro/module-slots";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { Kbd } from "@/components/ui/kbd";
import { ancestors } from "@/lib/documents/tree";
import { searchNodes } from "@/lib/documents/query";
import { formatRelative } from "@/lib/date";
import { cn } from "@/lib/utils";
import { useDocumentsStore } from "@/store/documents-store";
import { useUIStore } from "@/store/ui-store";
import type { DocumentNode } from "@/types/document";

export function CommandSearch() {
  const { commandOpen, setCommandOpen } = useUIStore();
  return (
    <Dialog open={commandOpen} onOpenChange={setCommandOpen}>
      <DialogContent showCloseButton={false} className="top-[18%] translate-y-0 gap-0 overflow-hidden p-0 sm:max-w-xl">
        <DialogTitle className="sr-only">Rechercher dans les documents</DialogTitle>
        <SearchPanel onDone={() => setCommandOpen(false)} />
      </DialogContent>
    </Dialog>
  );
}

function SearchPanel({ onDone }: { onDone: () => void }) {
  const router = useRouter();
  const { nodes, index } = useDocumentsStore();
  const setPreview = useUIStore((state) => state.setPreview);
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);

  const results = useMemo(() => searchNodes(index, nodes, query), [index, nodes, query]);

  const open = (node: DocumentNode) => {
    onDone();
    if (node.kind === "folder") router.push(`/files/${node.id}`);
    else setPreview(node.id);
  };

  const onKeyDown = (event: React.KeyboardEvent) => {
    if (event.key === "ArrowDown") {
      event.preventDefault();
      setActive((i) => Math.min(i + 1, results.length - 1));
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      setActive((i) => Math.max(i - 1, 0));
    } else if (event.key === "Enter" && results[active]) {
      open(results[active]);
    }
  };

  return (
    <div onKeyDown={onKeyDown}>
      <div className="border-border flex items-center gap-2.5 border-b px-4">
        <Icon icon={Search01Icon} size={17} className="text-muted-foreground" />
        <input
          autoFocus
          value={query}
          onChange={(event) => {
            setQuery(event.target.value);
            setActive(0);
          }}
          placeholder="Nom, tag ou description…"
          aria-label="Rechercher"
          className="placeholder:text-muted-foreground h-12 flex-1 bg-transparent text-sm outline-none"
        />
        <Kbd keys={["Échap"]} />
      </div>

      <ul role="listbox" aria-label="Résultats" className="scrollbar-slim max-h-80 overflow-y-auto p-1.5">
        {!query.trim() && <li className="text-muted-foreground px-3 py-8 text-center text-sm">Tapez pour chercher dans tous vos documents.</li>}
        {query.trim() && results.length === 0 && <li className="text-muted-foreground px-3 py-8 text-center text-sm">Aucun résultat pour « {query} ».</li>}
        {results.map((node, i) => {
          const trail = ancestors(index, node.id).map((folder) => folder.name).join(" / ");
          return (
            <li key={node.id} role="option" aria-selected={i === active}>
              <button
                type="button"
                onClick={() => open(node)}
                onMouseEnter={() => setActive(i)}
                className={cn("flex w-full items-center gap-3 rounded-lg px-2.5 py-2 text-left", i === active && "bg-muted")}
              >
                <FileIcon node={node} size="sm" />
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm font-medium">{node.name}</span>
                  <span className="text-muted-foreground block truncate text-xs">{trail || "Racine"} · {formatRelative(node.updatedAt)}</span>
                </span>
                {node.kind === "file" && <StatusBadge status={node.status} />}
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
