import { STORAGE_QUOTA_BYTES, UPLOAD_LIMITS } from "../../config/upload.ts";
import { extensionOf } from "../../config/file-types.ts";

// path and control chars: a name must never escape its folder or break a download header
const FORBIDDEN = /[\\/\u0000-\u001f\u007f]/g;

export function sanitizeName(raw: string): string | null {
  const name = raw.replace(FORBIDDEN, "").replace(/\s+/g, " ").trim();
  if (!name || name === "." || name === "..") return null;
  if (name.length <= UPLOAD_LIMITS.maxNameLength) return name;

  const extension = extensionOf(name);
  const suffix = extension ? `.${extension}` : "";
  return name.slice(0, UPLOAD_LIMITS.maxNameLength - suffix.length) + suffix;
}

export type FileRejection = "too-large" | "empty" | "blocked-type" | "invalid-name" | "quota-exceeded";

export const REJECTION_LABELS: Record<FileRejection, string> = {
  "too-large": "Fichier trop volumineux",
  empty: "Fichier vide",
  "blocked-type": "Type de fichier interdit",
  "invalid-name": "Nom de fichier invalide",
  "quota-exceeded": "Quota de stockage dépassé",
};

// upload rules: name, size, blocked extension, then quota. usedBytes is what is already stored.
// the store runs this again in addFile, so bypassing the UI doesn't skip the limits
export function validateFile(file: { name: string; size: number }, usedBytes = 0): FileRejection | null {
  if (!sanitizeName(file.name)) return "invalid-name";
  if (file.size <= 0) return "empty";
  if (file.size > UPLOAD_LIMITS.maxFileSize) return "too-large";
  if ((UPLOAD_LIMITS.blockedExtensions as readonly string[]).includes(extensionOf(file.name))) {
    return "blocked-type";
  }
  if (usedBytes + file.size > STORAGE_QUOTA_BYTES) return "quota-exceeded";
  return null;
}
