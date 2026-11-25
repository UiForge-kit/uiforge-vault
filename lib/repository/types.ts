import type { ActivityEntry, DocumentNode, DocumentsSnapshot } from "@/types/document";

// Persistence contract, the extension point for a real backend. Everything is async,
// even the localStorage version, so a REST or GraphQL API drops in unchanged.
// Writes are upserts: one PATCH per node server-side.
export interface DocumentsRepository {
  /** `null` until something is saved, the store then seeds the demo. */
  load(): Promise<DocumentsSnapshot | null>;
  upsertNodes(nodes: DocumentNode[]): Promise<void>;
  removeNodes(ids: string[]): Promise<void>;
  appendActivity(entries: ActivityEntry[]): Promise<void>;
  /** Replaces everything, used to seed or reset the demo. */
  replaceAll(snapshot: DocumentsSnapshot): Promise<void>;
}
