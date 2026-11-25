"use client";

import { useState } from "react";
import { Cancel01Icon } from "@hugeicons/core-free-icons";
import { Icon } from "@/components/icon";
import { Input } from "@/components/ui/input";
import { useCurrentMember } from "@/hooks/use-current-member";
import { useDocumentsStore } from "@/store/documents-store";
import type { DocumentNode } from "@/types/document";

export function TagsEditor({ node }: { node: DocumentNode }) {
  const { can } = useCurrentMember();
  const setTags = useDocumentsStore((state) => state.setTags);
  const [draft, setDraft] = useState("");
  const editable = can("edit");

  return (
    <div className="grid gap-2">
      <div className="flex flex-wrap gap-1.5">
        {node.tags.length === 0 && <span className="text-muted-foreground text-xs">Aucun tag</span>}
        {node.tags.map((tag) => (
          <span key={tag} className="bg-muted flex h-6 items-center gap-1 rounded-md pl-2 text-xs font-medium">
            {tag}
            {editable && (
              <button type="button" aria-label={`Retirer ${tag}`} onClick={() => setTags(node.id, node.tags.filter((t) => t !== tag))} className="text-muted-foreground hover:text-foreground px-1">
                <Icon icon={Cancel01Icon} size={11} />
              </button>
            )}
            {!editable && <span className="pr-1" />}
          </span>
        ))}
      </div>
      {editable && (
        <form
          onSubmit={(event) => {
            event.preventDefault();
            if (!draft.trim()) return;
            setTags(node.id, [...node.tags, draft]);
            setDraft("");
          }}
        >
          <Input value={draft} onChange={(event) => setDraft(event.target.value)} placeholder="Ajouter un tag, Entrée pour valider" aria-label="Ajouter un tag" maxLength={30} className="h-8 text-sm" />
        </form>
      )}
    </div>
  );
}
