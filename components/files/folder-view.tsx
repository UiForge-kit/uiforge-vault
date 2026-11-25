"use client";

import { useMemo } from "react";
import Link from "next/link";
import { Folder01Icon } from "@hugeicons/core-free-icons";
import { Breadcrumb } from "@/components/files/breadcrumb";
import { FilesView } from "@/components/files/files-view";
import { EmptyState } from "@/components/empty-state";
import { Button } from "@/components/ui/button";
import { useCurrentFolderId } from "@/hooks/use-current-folder";
import type { Scope } from "@/lib/documents/query";
import { ancestors, isLive } from "@/lib/documents/tree";
import { useDocumentsStore } from "@/store/documents-store";

export function FolderView() {
  const folderId = useCurrentFolderId();
  const { index, hydrated } = useDocumentsStore();
  const folder = folderId ? index.byId.get(folderId) : null;
  const scope = useMemo<Scope>(() => ({ type: "folder", folderId }), [folderId]);

  if (folderId && hydrated && (folder?.kind !== "folder" || !isLive(index, folder))) {
    return (
      <div className="surface-card">
        <EmptyState
          icon={Folder01Icon}
          title="Dossier introuvable"
          description="Ce dossier a été supprimé, déplacé ou n'a jamais existé."
          action={<Button render={<Link href="/files" />}>Retour aux fichiers</Button>}
        />
      </div>
    );
  }

  return (
    <FilesView
      key={folderId ?? "root"}
      scope={scope}
      title={folder?.name ?? "Tous les fichiers"}
      description={folder ? undefined : "Votre espace documentaire, de la racine aux sous-dossiers."}
      eyebrow={folderId && folder ? <Breadcrumb trail={ancestors(index, folder.id)} /> : undefined}
      empty={{ icon: Folder01Icon, title: "Ce dossier est vide", description: "Glissez des fichiers ici ou utilisez le bouton Téléverser." }}
    />
  );
}
