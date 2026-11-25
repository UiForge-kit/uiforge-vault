import { sanitizeName } from "@/lib/documents/names";
import { blobUrlOf } from "@/lib/upload/preview-urls";
import type { DocumentNode } from "@/types/document";

// Download entry point: real content if the file was dropped this session, else a demo
// text file (no binary is stored). Swap for a signed URL or API call with a real backend.
export function downloadNode(node: DocumentNode): void {
  if (node.kind !== "file") return;
  const stored = blobUrlOf(node.id);
  const url = stored ?? URL.createObjectURL(new Blob([`Fichier de démonstration : ${node.name}\n`], { type: "text/plain" }));

  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = sanitizeName(node.name) ?? "document";
  anchor.click();
  if (!stored) setTimeout(() => URL.revokeObjectURL(url), 0);
}
