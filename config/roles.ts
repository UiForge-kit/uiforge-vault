import type { MemberRole } from "../types/document";

// UI-side checks only, a real API must redo them.
export type Permission =
  | "upload"
  | "edit"
  | "delete"
  | "share"
  | "submit"
  | "review"
  | "empty-trash"
  | "view-audit";

export const ROLE_LABELS: Record<MemberRole, string> = {
  admin: "Administrateur",
  reviewer: "Validateur",
  editor: "Éditeur",
  viewer: "Lecteur",
};
