export interface Limits {
  // bytes
  maxFileSize: number;
  maxFilesPerBatch: number;
  /** Bytes. */
  storageQuotaBytes: number;
}

const MB = 1024 * 1024;

// Free tier limits, read by config/upload.ts. a real backend must enforce them too
export const LIMITS: Limits = {
  maxFileSize: 10 * MB,
  maxFilesPerBatch: 5,
  storageQuotaBytes: 1024 * MB,
};
