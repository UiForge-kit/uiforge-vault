"use client";

import { useDocumentsStore } from "@/store/documents-store";

export function useDocumentsReady(): boolean {
  return useDocumentsStore((state) => state.hydrated);
}
