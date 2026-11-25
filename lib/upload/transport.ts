// Upload contract. The mock simulates a throughput, a real one posts the file
// (multipart, presigned S3 URL, tus...). `offset` lets a paused upload resume when
// the protocol supports it.
export interface UploadRequest {
  file: File;
  /** Fraction already sent, 0 to 1. */
  offset: number;
  onProgress: (progress: number) => void;
  signal: AbortSignal;
}

export interface UploadTransport {
  send(request: UploadRequest): Promise<void>;
}

const TICK_MS = 120;
// simulated bytes per second, capped so even a big file finishes
const BYTES_PER_SECOND = 6 * 1024 * 1024;

export const mockTransport: UploadTransport = {
  send({ file, offset, onProgress, signal }) {
    return new Promise((resolve, reject) => {
      let progress = offset;
      const step = Math.max(0.02, (BYTES_PER_SECOND * (TICK_MS / 1000)) / Math.max(file.size, 1));

      const timer = setInterval(() => {
        progress = Math.min(1, progress + step * (0.6 + Math.random() * 0.8));
        onProgress(progress);
        if (progress >= 1) {
          clearInterval(timer);
          resolve();
        }
      }, TICK_MS);

      signal.addEventListener(
        "abort",
        () => {
          clearInterval(timer);
          reject(new DOMException("Envoi interrompu", "AbortError"));
        },
        { once: true },
      );
    });
  },
};
