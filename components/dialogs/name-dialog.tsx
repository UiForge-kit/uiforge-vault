"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { UPLOAD_LIMITS } from "@/config/upload";
import { sanitizeName } from "@/lib/documents/names";

interface NameDialogProps {
  title: string;
  description: string;
  submitLabel: string;
  initial?: string;
  onSubmit: (name: string) => boolean;
  onClose: () => void;
}

export function NameDialog({ title, description, submitLabel, initial = "", onSubmit, onClose }: NameDialogProps) {
  const [value, setValue] = useState(initial);
  const [error, setError] = useState<string | null>(null);

  const submit = (event: React.FormEvent) => {
    event.preventDefault();
    const name = sanitizeName(value);
    if (!name) return setError("Saisissez un nom valide, sans barre oblique.");
    if (onSubmit(name)) onClose();
    else setError("Action impossible avec votre rôle actuel.");
  };

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent>
        <form onSubmit={submit} className="grid gap-4">
          <DialogHeader>
            <DialogTitle>{title}</DialogTitle>
            <DialogDescription>{description}</DialogDescription>
          </DialogHeader>
          <div className="grid gap-1.5">
            <Input
              autoFocus
              aria-label="Nom"
              aria-invalid={!!error}
              maxLength={UPLOAD_LIMITS.maxNameLength}
              value={value}
              onFocus={(event) => event.currentTarget.select()}
              onChange={(event) => {
                setValue(event.target.value);
                setError(null);
              }}
            />
            {error && <p role="alert" className="text-destructive text-xs">{error}</p>}
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={onClose}>Annuler</Button>
            <Button type="submit">{submitLabel}</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
