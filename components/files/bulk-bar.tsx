"use client";

import {
  Cancel01Icon,
  Delete02Icon,
  Download04Icon,
  Move01Icon,
  RepeatIcon,
  Share08Icon,
  StarIcon,
} from "@hugeicons/core-free-icons";
import { AnimatePresence, motion } from "motion/react";
import { Icon } from "@/components/icon";
import { Button } from "@/components/ui/button";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { useNodeActions } from "@/hooks/use-node-actions";
import { useDocumentsStore } from "@/store/documents-store";
import { useSelectionStore } from "@/store/selection-store";

function BarButton({ label, icon, onClick, destructive }: { label: string; icon: typeof StarIcon; onClick: () => void; destructive?: boolean }) {
  return (
    <Tooltip>
      <TooltipTrigger
        render={<Button variant="ghost" size="icon" onClick={onClick} className={destructive ? "text-destructive hover:text-destructive" : undefined} />}
        aria-label={label}
      >
        <Icon icon={icon} size={17} />
      </TooltipTrigger>
      <TooltipContent>{label}</TooltipContent>
    </Tooltip>
  );
}

export function BulkBar() {
  const { ids, clear } = useSelectionStore();
  const index = useDocumentsStore((state) => state.index);
  const actions = useNodeActions();
  const nodes = ids.map((id) => index.byId.get(id)).filter((node) => !!node);
  const inTrash = nodes.length > 0 && nodes.every((node) => node.trashedAt);
  const files = nodes.filter((node) => node.kind === "file");

  const after = (run: () => void) => () => {
    run();
    clear();
  };

  return (
    <AnimatePresence>
      {ids.length > 0 && (
        <motion.div
          role="toolbar"
          aria-label="Actions sur la sélection"
          initial={{ y: 24, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 24, opacity: 0 }}
          transition={{ duration: 0.18 }}
          className="bg-popover ring-foreground/10 shadow-pop fixed bottom-6 left-1/2 z-30 flex max-w-[calc(100vw-1.5rem)] -translate-x-1/2 items-center gap-0.5 rounded-2xl p-1.5 ring-1"
        >
          <span className="px-3 text-sm font-medium" data-numeric>
            {ids.length} sélectionné{ids.length > 1 ? "s" : ""}
          </span>
          <span className="bg-border mx-1 h-5 w-px" />
          {inTrash ? (
            <>
              {actions.can("delete") && <BarButton label="Restaurer" icon={RepeatIcon} onClick={after(() => actions.restore(ids))} />}
              {actions.can("empty-trash") && <BarButton label="Supprimer définitivement" icon={Delete02Icon} destructive onClick={() => actions.remove(ids)} />}
            </>
          ) : (
            <>
              {ids.length === 1 && actions.can("share") && <BarButton label="Partager" icon={Share08Icon} onClick={() => nodes[0] && actions.share(nodes[0])} />}
              <BarButton label="Favori" icon={StarIcon} onClick={after(() => actions.star(ids))} />
              {files.length > 0 && <BarButton label="Télécharger" icon={Download04Icon} onClick={() => files.forEach(actions.download)} />}
              {actions.can("edit") && <BarButton label="Déplacer" icon={Move01Icon} onClick={() => actions.move(ids)} />}
              {actions.can("delete") && <BarButton label="Mettre à la corbeille" icon={Delete02Icon} destructive onClick={after(() => actions.trash(ids))} />}
            </>
          )}
          <span className="bg-border mx-1 h-5 w-px" />
          <BarButton label="Désélectionner" icon={Cancel01Icon} onClick={clear} />
        </motion.div>
      )}
    </AnimatePresence>
  );
}
