"use client";

import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useDocumentsStore } from "@/store/documents-store";
import { useSelectionStore } from "@/store/selection-store";

export function DeleteDialog({ ids, onClose }: { ids: string[]; onClose: () => void }) {
  const deleteForever = useDocumentsStore((state) => state.deleteForever);
  const count = ids.length;

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Supprimer définitivement ?</DialogTitle>
          <DialogDescription>
            {count > 1 ? `Ces ${count} éléments seront supprimés` : "Cet élément sera supprimé"}, avec tout leur
            contenu et leur historique de versions. Cette action est irréversible.
          </DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <Button variant="outline" onClick={onClose}>Annuler</Button>
          <Button
            variant="destructive"
            onClick={() => {
              deleteForever(ids);
              useSelectionStore.getState().clear();
              onClose();
            }}
          >
            Supprimer
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
