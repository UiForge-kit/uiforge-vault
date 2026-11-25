"use client";

import { useRouter } from "next/navigation";
import { useCurrentMember } from "@/hooks/use-current-member";
import { downloadNode } from "@/lib/download";
import { useDocumentsStore } from "@/store/documents-store";
import { useUIStore } from "@/store/ui-store";
import type { DocumentNode } from "@/types/document";

export function useNodeActions() {
  const router = useRouter();
  const { can } = useCurrentMember();
  const docs = useDocumentsStore.getState;
  const { openDialog, setPreview } = useUIStore();

  return {
    can,
    open(node: DocumentNode) {
      if (node.trashedAt) return setPreview(node.id);
      if (node.kind === "folder") router.push(`/files/${node.id}`);
      else setPreview(node.id);
    },
    details: (node: DocumentNode) => setPreview(node.id),
    share: (node: DocumentNode) => openDialog({ type: "share", id: node.id }),
    rename: (node: DocumentNode) => openDialog({ type: "rename", id: node.id }),
    move: (ids: string[]) => openDialog({ type: "move", ids }),
    remove: (ids: string[]) => openDialog({ type: "delete", ids }),
    star: (ids: string[]) => docs().toggleStar(ids),
    trash: (ids: string[]) => docs().trash(ids),
    restore: (ids: string[]) => docs().restore(ids),
    download: downloadNode,
  };
}
