import type { DocumentNode, FileCategory } from "../../types/document.ts";
import { fileCategory } from "./query.ts";

export interface StorageUsage {
  total: number;
  byCategory: Array<{ category: FileCategory; bytes: number }>;
}

// trash counts toward the quota until it is emptied
export function storageUsage(nodes: readonly DocumentNode[]): StorageUsage {
  const bytes = new Map<FileCategory, number>();
  let total = 0;
  for (const node of nodes) {
    if (node.kind !== "file") continue;
    total += node.size;
    bytes.set(fileCategory(node), (bytes.get(fileCategory(node)) ?? 0) + node.size);
  }
  return {
    total,
    byCategory: [...bytes.entries()]
      .map(([category, size]) => ({ category, bytes: size }))
      .sort((a, b) => b.bytes - a.bytes),
  };
}
