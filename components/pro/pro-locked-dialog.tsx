"use client";

import { ProLocked } from "@/components/pro/pro-locked";
import type { ModuleId } from "@/config/module-ids";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";

export function ProLockedDialog({ feature, onClose }: { feature: ModuleId; onClose: () => void }) {
  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="p-0 sm:max-w-md" showCloseButton>
        <DialogTitle className="sr-only">Fonctionnalité Pro</DialogTitle>
        <DialogDescription className="sr-only">Cette fonctionnalité est disponible en Pro.</DialogDescription>
        <ProLocked feature={feature} />
      </DialogContent>
    </Dialog>
  );
}
