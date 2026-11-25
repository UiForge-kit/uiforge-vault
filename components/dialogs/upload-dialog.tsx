"use client";

import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Dropzone } from "@/components/upload/dropzone";
import { UploadItemRow } from "@/components/upload/upload-item";
import { useDocumentsStore } from "@/store/documents-store";
import { useUploadStore } from "@/store/upload-store";

export function UploadDialog({ parentId, onClose }: { parentId: string | null; onClose: () => void }) {
  const { items, rejected, enqueue, clearFinished, dismissRejected } = useUploadStore();
  const target = useDocumentsStore((state) => (parentId ? state.index.byId.get(parentId)?.name : null));
  const hasDone = items.some((item) => item.status === "done");

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-h-[88dvh] gap-4 overflow-hidden sm:max-w-xl">
        <DialogHeader>
          <DialogTitle>Téléverser des fichiers</DialogTitle>
          <DialogDescription>Destination : {target ?? "racine de l'espace"}</DialogDescription>
        </DialogHeader>

        <Dropzone onFiles={(files) => enqueue(files, parentId)} />

        {rejected.length > 0 && (
          <div role="alert" className="bg-destructive/10 text-destructive rounded-lg p-3 text-xs">
            <div className="flex items-center justify-between">
              <p className="font-medium">{rejected.length} fichier{rejected.length > 1 ? "s" : ""} refusé{rejected.length > 1 ? "s" : ""}</p>
              <button type="button" onClick={dismissRejected} className="underline">Masquer</button>
            </div>
            <ul className="mt-1 space-y-0.5">
              {rejected.map((file, index) => (
                <li key={`${file.name}-${index}`} className="truncate">{file.name} — {file.reason}</li>
              ))}
            </ul>
          </div>
        )}

        {items.length > 0 && (
          <>
            <ul className="scrollbar-slim -mr-2 flex max-h-72 flex-col gap-2 overflow-y-auto pr-2">
              {items.map((item) => (
                <UploadItemRow key={item.id} item={item} />
              ))}
            </ul>
            {hasDone && (
              <Button variant="ghost" size="sm" className="self-start" onClick={clearFinished}>
                Effacer les envois terminés
              </Button>
            )}
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}
