import { readPersisted, storageKey, writePersisted } from "@/lib/storage/persisted";
import type { ActivityEntry, DocumentNode } from "@/types/document";
import type { DocumentsRepository } from "./types";

// localStorage implementation of DocumentsRepository. Two keys: the log grows fast,
// so it lives apart from the tree and isn't rewritten on every rename
const KEY_NODES = storageKey("nodes");
const KEY_ACTIVITY = storageKey("activity");
// oldest entries drop off so the log can't fill localStorage
const ACTIVITY_CAP = 500;

export const localRepository: DocumentsRepository = {
  async load() {
    const nodes = readPersisted<DocumentNode[] | null>(KEY_NODES, null);
    if (!nodes) return null;
    return { nodes, activity: readPersisted<ActivityEntry[]>(KEY_ACTIVITY, []) };
  },

  async upsertNodes(nodes) {
    const byId = new Map(readPersisted<DocumentNode[]>(KEY_NODES, []).map((node) => [node.id, node]));
    for (const node of nodes) byId.set(node.id, node);
    writePersisted(KEY_NODES, [...byId.values()]);
  },

  async removeNodes(ids) {
    const doomed = new Set(ids);
    writePersisted(
      KEY_NODES,
      readPersisted<DocumentNode[]>(KEY_NODES, []).filter((node) => !doomed.has(node.id)),
    );
  },

  async appendActivity(entries) {
    const current = readPersisted<ActivityEntry[]>(KEY_ACTIVITY, []);
    writePersisted(KEY_ACTIVITY, [...entries, ...current].slice(0, ACTIVITY_CAP));
  },

  async replaceAll(snapshot) {
    writePersisted(KEY_NODES, snapshot.nodes);
    writePersisted(KEY_ACTIVITY, snapshot.activity);
  },
};
