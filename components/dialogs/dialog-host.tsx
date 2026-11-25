"use client";

import { DeleteDialog } from "@/components/dialogs/delete-dialog";
import { MoveDialog } from "@/components/dialogs/move-dialog";
import { NameDialog } from "@/components/dialogs/name-dialog";
import { UploadDialog } from "@/components/dialogs/upload-dialog";
import { ShareDialog } from "@/components/pro/module-slots";
import { useDocumentsStore } from "@/store/documents-store";
import { useUIStore } from "@/store/ui-store";

export function DialogHost() {
  const { dialog, closeDialog } = useUIStore();
  const { createFolder, rename } = useDocumentsStore.getState();
  const renamed = useDocumentsStore((state) => (dialog?.type === "rename" ? state.index.byId.get(dialog.id) : undefined));

  if (!dialog) return null;

  switch (dialog.type) {
    case "upload":
      return <UploadDialog parentId={dialog.parentId} onClose={closeDialog} />;
    case "new-folder":
      return (
        <NameDialog
          title="Nouveau dossier"
          description="Donnez un nom à ce dossier."
          submitLabel="Créer"
          onSubmit={(name) => createFolder(dialog.parentId, name) !== null}
          onClose={closeDialog}
        />
      );
    case "rename":
      return renamed ? (
        <NameDialog
          title="Renommer"
          description="Le nom doit rester unique dans son dossier."
          submitLabel="Renommer"
          initial={renamed.name}
          onSubmit={(name) => rename(dialog.id, name)}
          onClose={closeDialog}
        />
      ) : null;
    case "move":
      return <MoveDialog ids={dialog.ids} onClose={closeDialog} />;
    case "share":
      return <ShareDialog id={dialog.id} onClose={closeDialog} />;
    case "delete":
      return <DeleteDialog ids={dialog.ids} onClose={closeDialog} />;
  }
}
