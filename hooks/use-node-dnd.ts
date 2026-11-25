"use client";

import { useState } from "react";
import { useDocumentsStore } from "@/store/documents-store";
import { useSelectionStore } from "@/store/selection-store";
import type { DocumentNode } from "@/types/document";

const MIME = "application/x-vault-nodes";

// files dragged in from the OS take the DropOverlay path, they are ignored here
export function useNodeDnd() {
  const [overId, setOverId] = useState<string | null>(null);

  return {
    overId,
    dragProps(node: DocumentNode) {
      return {
        draggable: !node.trashedAt,
        onDragStart(event: React.DragEvent) {
          const selected = useSelectionStore.getState().ids;
          const ids = selected.includes(node.id) ? selected : [node.id];
          event.dataTransfer.setData(MIME, JSON.stringify(ids));
          event.dataTransfer.effectAllowed = "move";
        },
      };
    },
    dropProps(folder: DocumentNode) {
      if (folder.kind !== "folder" || folder.trashedAt) return {};
      return {
        onDragOver(event: React.DragEvent) {
          if (!event.dataTransfer.types.includes(MIME)) return;
          event.preventDefault();
          setOverId(folder.id);
        },
        onDragLeave() {
          setOverId((current) => (current === folder.id ? null : current));
        },
        onDrop(event: React.DragEvent) {
          setOverId(null);
          const raw = event.dataTransfer.getData(MIME);
          if (!raw) return;
          event.preventDefault();
          try {
            const ids = JSON.parse(raw) as string[];
            useDocumentsStore.getState().move(ids, folder.id);
            useSelectionStore.getState().clear();
          } catch {
          }
        },
      };
    },
  };
}
