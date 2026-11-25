"use client";

import { useEffect, useMemo, useState } from "react";
import { Delete02Icon, FolderAddIcon, Upload04Icon } from "@hugeicons/core-free-icons";
import type { IconSvgElement } from "@hugeicons/react";
import { BulkBar } from "@/components/files/bulk-bar";
import { FileGrid } from "@/components/files/file-grid";
import { FileList } from "@/components/files/file-list";
import { FilesToolbar } from "@/components/files/files-toolbar";
import { EmptyState } from "@/components/empty-state";
import { Icon } from "@/components/icon";
import { PageHeader } from "@/components/page-header";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { FILE_CATEGORIES } from "@/config/file-types";
import { useCurrentMember } from "@/hooks/use-current-member";
import { applyQuery, collectTags, defaultQueryFor, fileCategory, selectScope, type FileQuery, type Scope } from "@/lib/documents/query";
import { useDocumentsStore } from "@/store/documents-store";
import { usePreferencesStore } from "@/store/preferences-store";
import { useSelectionStore } from "@/store/selection-store";
import { useUIStore } from "@/store/ui-store";
import type { FileNode } from "@/types/document";

interface FilesViewProps {
  scope: Scope;
  title: string;
  description?: string;
  eyebrow?: React.ReactNode;
  empty: { icon: IconSvgElement; title: string; description: string };
}

export function FilesView({ scope, title, description, eyebrow, empty }: FilesViewProps) {
  const { nodes, index, hydrated } = useDocumentsStore();
  const viewMode = usePreferencesStore((state) => state.viewMode);
  const { member, can } = useCurrentMember();
  const openDialog = useUIStore((state) => state.openDialog);
  const [query, setQuery] = useState<FileQuery>(() => defaultQueryFor(scope));

  // selection must not survive a view change
  useEffect(() => () => useSelectionStore.getState().clear(), []);

  const scoped = useMemo(() => selectScope(index, nodes, scope, member.id), [index, nodes, scope, member.id]);
  const visible = useMemo(() => applyQuery(scoped, query), [scoped, query]);
  const categories = useMemo(() => {
    const present = new Set(scoped.filter((node) => node.kind === "file").map((node) => fileCategory(node as FileNode)));
    return FILE_CATEGORIES.map((category) => category.id).filter((id) => present.has(id));
  }, [scoped]);
  const tags = useMemo(() => collectTags(scoped), [scoped]);

  const parentId = scope.type === "folder" ? scope.folderId : null;
  const patchQuery = (patch: Partial<FileQuery>) => setQuery((current) => ({ ...current, ...patch }));
  const onSort = (key: FileQuery["sortKey"]) =>
    setQuery((current) => ({
      ...current,
      sortKey: key,
      sortDirection: current.sortKey === key && current.sortDirection === "asc" ? "desc" : "asc",
    }));

  const actions =
    scope.type === "folder" ? (
      <>
        {can("edit") && (
          <Button variant="outline" className="h-9" onClick={() => openDialog({ type: "new-folder", parentId })}>
            <Icon icon={FolderAddIcon} size={15} /> Nouveau dossier
          </Button>
        )}
        {can("upload") && (
          <Button className="bg-brand text-brand-foreground hover:bg-brand/90 h-9" onClick={() => openDialog({ type: "upload", parentId })}>
            <Icon icon={Upload04Icon} size={15} /> Téléverser
          </Button>
        )}
      </>
    ) : scope.type === "trash" && can("empty-trash") && scoped.length > 0 ? (
      <Button variant="destructive" className="h-9" onClick={() => openDialog({ type: "delete", ids: scoped.map((node) => node.id) })}>
        <Icon icon={Delete02Icon} size={15} /> Vider la corbeille
      </Button>
    ) : null;

  return (
    <>
      <PageHeader title={title} description={description} eyebrow={eyebrow} actions={actions} />

      {!hydrated ? (
        <div className="flex flex-col gap-2">
          {Array.from({ length: 6 }, (_, i) => (
            <Skeleton key={i} className="h-14 w-full rounded-xl" />
          ))}
        </div>
      ) : (
        <>
          {scoped.length > 0 && (
            <FilesToolbar query={query} onChange={patchQuery} categories={categories} tags={tags} showStatus={scope.type !== "trash"} />
          )}

          {scoped.length === 0 ? (
            <div className="surface-card">
              <EmptyState icon={empty.icon} title={empty.title} description={empty.description} />
            </div>
          ) : visible.length === 0 ? (
            <div className="surface-card">
              <EmptyState icon={empty.icon} title="Aucun résultat" description="Aucun élément ne correspond à ces filtres." />
            </div>
          ) : viewMode === "grid" ? (
            <FileGrid nodes={visible} />
          ) : (
            <FileList nodes={visible} sortKey={query.sortKey} sortDirection={query.sortDirection} onSort={onSort} />
          )}
        </>
      )}

      <BulkBar />
    </>
  );
}
