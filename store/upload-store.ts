"use client";

// Upload queue: 3 parallel transfers, pause, resume, cancel, retry. The transport is
// injectable (lib/upload/transport.ts). The document is only created in the DMS once
// the transfer is done, never before.
import { create } from "zustand";
import { UPLOAD_LIMITS } from "@/config/upload";
import { createId } from "@/lib/id";
import { REJECTION_LABELS, validateFile } from "@/lib/documents/names";
import { storageUsage } from "@/lib/documents/stats";
import { rememberBlob } from "@/lib/upload/preview-urls";
import { mockTransport, type UploadTransport } from "@/lib/upload/transport";
import { useDocumentsStore } from "@/store/documents-store";

const CONCURRENCY = 3;

export type UploadStatus = "queued" | "uploading" | "paused" | "done" | "error";

export interface UploadItem {
  id: string;
  file: File;
  parentId: string | null;
  status: UploadStatus;
  progress: number;
  error?: string;
}

interface UploadState {
  items: UploadItem[];
  rejected: Array<{ name: string; reason: string }>;
  enqueue: (files: File[], parentId: string | null) => void;
  pause: (id: string) => void;
  resume: (id: string) => void;
  cancel: (id: string) => void;
  retry: (id: string) => void;
  clearFinished: () => void;
  dismissRejected: () => void;
}

// abort controllers aren't React state, kept outside the store
const controllers = new Map<string, AbortController>();
let transport: UploadTransport = mockTransport;

// plug a real HTTP transport in place of the simulated one
export function setUploadTransport(next: UploadTransport): void {
  transport = next;
}

export const useUploadStore = create<UploadState>((set, get) => {
  const patch = (id: string, values: Partial<UploadItem>) =>
    set((state) => ({ items: state.items.map((item) => (item.id === id ? { ...item, ...values } : item)) }));

  const start = async (id: string) => {
    const item = get().items.find((candidate) => candidate.id === id);
    if (!item) return;
    const controller = new AbortController();
    controllers.set(id, controller);
    patch(id, { status: "uploading", error: undefined });

    try {
      await transport.send({
        file: item.file,
        offset: item.progress,
        signal: controller.signal,
        onProgress: (progress) => patch(id, { progress }),
      });
      const created = useDocumentsStore.getState().addFile({
        parentId: item.parentId,
        name: item.file.name,
        size: item.file.size,
        mime: item.file.type,
      });
      if (!created) {
        const reason = validateFile(item.file, storageUsage(useDocumentsStore.getState().nodes).total);
        throw new Error(reason ? REJECTION_LABELS[reason] : "Droits insuffisants pour ajouter ce fichier.");
      }
      rememberBlob(created.id, item.file);
      patch(id, { status: "done", progress: 1 });
    } catch (error) {
      // pause and cancel go through abort, that's not a failure
      if (error instanceof DOMException && error.name === "AbortError") return;
      patch(id, { status: "error", error: error instanceof Error ? error.message : "Échec de l'envoi" });
    } finally {
      controllers.delete(id);
      pump();
    }
  };

  const pump = () => {
    const { items } = get();
    let free = CONCURRENCY - items.filter((item) => item.status === "uploading").length;
    for (const item of items) {
      if (free <= 0) break;
      if (item.status === "queued") {
        free -= 1;
        void start(item.id);
      }
    }
  };

  return {
    items: [],
    rejected: [],

    enqueue(files, parentId) {
      const rejected: UploadState["rejected"] = [];
      const accepted: UploadItem[] = [];
      // Quota: what is stored, plus what is already on its way, plus this batch.
      const inFlight = get().items
        .filter((item) => item.status !== "done" && item.status !== "error")
        .reduce((sum, item) => sum + item.file.size, 0);
      let used = storageUsage(useDocumentsStore.getState().nodes).total + inFlight;
      for (const file of files) {
        const reason = validateFile(file, used);
        if (reason) rejected.push({ name: file.name, reason: REJECTION_LABELS[reason] });
        else if (accepted.length >= UPLOAD_LIMITS.maxFilesPerBatch) rejected.push({ name: file.name, reason: `Maximum ${UPLOAD_LIMITS.maxFilesPerBatch} fichiers par envoi` });
        else {
          accepted.push({ id: createId("up"), file, parentId, status: "queued", progress: 0 });
          used += file.size;
        }
      }
      set((state) => ({ items: [...accepted, ...state.items], rejected }));
      pump();
    },

    pause(id) {
      controllers.get(id)?.abort();
      patch(id, { status: "paused" });
      pump();
    },

    resume(id) {
      patch(id, { status: "queued" });
      pump();
    },

    cancel(id) {
      controllers.get(id)?.abort();
      set((state) => ({ items: state.items.filter((item) => item.id !== id) }));
      pump();
    },

    retry(id) {
      patch(id, { status: "queued", progress: 0, error: undefined });
      pump();
    },

    clearFinished() {
      set((state) => ({ items: state.items.filter((item) => item.status !== "done") }));
    },

    dismissRejected() {
      set({ rejected: [] });
    },
  };
});
