"use client";

import { FileIcon } from "@/components/files/file-icon";
import { fileCategory } from "@/lib/documents/query";
import { blobUrlOf } from "@/lib/upload/preview-urls";
import type { DocumentNode } from "@/types/document";

export function PreviewVisual({ node }: { node: DocumentNode }) {
  const url = node.kind === "file" && fileCategory(node) === "image" ? blobUrlOf(node.id) : undefined;

  return (
    <div className="bg-muted/60 border-border grid h-44 place-items-center overflow-hidden rounded-xl border">
      {url ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={url} alt={`Aperçu de ${node.name}`} className="size-full object-contain" />
      ) : (
        <FileIcon node={node} size="lg" />
      )}
    </div>
  );
}
