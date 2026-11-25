import { LIMITS } from "./limits.ts";

// Client-side limits, the server must enforce them too.
export const UPLOAD_LIMITS = {
  maxFileSize: LIMITS.maxFileSize,
  maxFilesPerBatch: LIMITS.maxFilesPerBatch,
  maxNameLength: 120,
  blockedExtensions: ["exe", "msi", "bat", "cmd", "com", "scr", "sh", "ps1", "vbs", "jar", "apk", "dll"],
} as const;

// demo quota shown in the sidebar and enforced when files are added
export const STORAGE_QUOTA_BYTES = LIMITS.storageQuotaBytes;
