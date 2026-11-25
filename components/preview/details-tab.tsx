import { TagsEditor } from "@/components/preview/tags-editor";
import { getCategory } from "@/config/file-types";
import { fileCategory } from "@/lib/documents/query";
import { formatDate } from "@/lib/date";
import { formatBytes } from "@/lib/format";
import { getMember } from "@/lib/mock/members";
import type { DocumentNode } from "@/types/document";

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex items-baseline justify-between gap-4 py-2 text-sm">
      <dt className="text-muted-foreground">{label}</dt>
      <dd className="min-w-0 truncate text-right" data-numeric>{children}</dd>
    </div>
  );
}

export function DetailsTab({ node }: { node: DocumentNode }) {
  return (
    <div className="grid gap-5">
      <dl className="divide-border divide-y">
        <Row label="Type">{node.kind === "folder" ? "Dossier" : getCategory(fileCategory(node)).label}</Row>
        {node.kind === "file" && <Row label="Taille">{formatBytes(node.size)}</Row>}
        {node.kind === "file" && <Row label="Format">{node.mime}</Row>}
        <Row label="Propriétaire">{getMember(node.ownerId).name}</Row>
        <Row label="Créé le">{formatDate(node.createdAt)}</Row>
        <Row label="Modifié le">{formatDate(node.updatedAt)}</Row>
      </dl>
      {node.kind === "file" && node.description && <p className="text-muted-foreground text-sm leading-relaxed">{node.description}</p>}
      <section className="grid gap-2">
        <h3 className="label-caps">Tags</h3>
        <TagsEditor node={node} />
      </section>
    </div>
  );
}
