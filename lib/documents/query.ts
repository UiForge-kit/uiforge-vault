// List selection, filter and sort. A Scope says where we start (folder, recents,
// starred...), a FileQuery what the user narrowed down on top.
import type { DocumentNode, DocumentStatus, FileCategory, FileNode } from "../../types/document.ts";
import { categoryOf } from "../../config/file-types.ts";
import { isLive, liveChildren, type TreeIndex } from "./tree.ts";

export type Scope =
  | { type: "folder"; folderId: string | null }
  | { type: "recents" }
  | { type: "favorites" }
  | { type: "trash" }
  // A selection supplied by a module, e.g. a "shared with me" view.
  | { type: "custom"; select: (index: TreeIndex, nodes: readonly DocumentNode[], memberId: string) => DocumentNode[] };

export type SortKey = "name" | "updatedAt" | "size" | "type";
export type SortDirection = "asc" | "desc";

export interface FileQuery {
  text: string;
  category: FileCategory | "all";
  status: DocumentStatus | "all";
  tag: string | null;
  sortKey: SortKey;
  sortDirection: SortDirection;
}

export const DEFAULT_QUERY: FileQuery = {
  text: "",
  category: "all",
  status: "all",
  tag: null,
  sortKey: "name",
  sortDirection: "asc",
};

const RECENTS_LIMIT = 50;

export const fileCategory = (node: FileNode): FileCategory => categoryOf(node.name);

export function selectScope(
  index: TreeIndex,
  nodes: readonly DocumentNode[],
  scope: Scope,
  memberId: string,
): DocumentNode[] {
  switch (scope.type) {
    case "folder":
      return liveChildren(index, scope.folderId);
    case "recents":
      return nodes
        .filter((node) => node.kind === "file" && isLive(index, node))
        .sort((a, b) => Date.parse(b.updatedAt) - Date.parse(a.updatedAt))
        .slice(0, RECENTS_LIMIT);
    case "favorites":
      return nodes.filter((node) => node.starred && isLive(index, node));
    case "trash":
      return nodes.filter((node) => node.trashedAt !== null);
    case "custom":
      return scope.select(index, nodes, memberId);
  }
}

export function applyQuery(nodes: readonly DocumentNode[], query: FileQuery): DocumentNode[] {
  const needle = query.text.trim().toLowerCase();
  const filtered = nodes.filter((node) => {
    if (needle && !node.name.toLowerCase().includes(needle)) return false;
    if (query.tag && !node.tags.includes(query.tag)) return false;
    // type and status filters only hit files, folders stay so the tree doesn't vanish
    if (node.kind === "file") {
      if (query.category !== "all" && fileCategory(node) !== query.category) return false;
      if (query.status !== "all" && node.status !== query.status) return false;
    } else if (query.category !== "all" || query.status !== "all") {
      return false;
    }
    return true;
  });
  return sortNodes(filtered, query.sortKey, query.sortDirection);
}

const collator = new Intl.Collator("fr", { numeric: true, sensitivity: "base" });

export function sortNodes(
  nodes: readonly DocumentNode[],
  key: SortKey,
  direction: SortDirection,
): DocumentNode[] {
  const sign = direction === "asc" ? 1 : -1;
  const compare = (a: DocumentNode, b: DocumentNode): number => {
    switch (key) {
      case "updatedAt":
        return Date.parse(a.updatedAt) - Date.parse(b.updatedAt);
      case "size":
        return (a.kind === "file" ? a.size : 0) - (b.kind === "file" ? b.size : 0);
      case "type":
        return collator.compare(
          a.kind === "file" ? fileCategory(a) : "",
          b.kind === "file" ? fileCategory(b) : "",
        );
      default:
        return collator.compare(a.name, b.name);
    }
  };
  return [...nodes].sort((a, b) => {
    if (a.kind !== b.kind) return a.kind === "folder" ? -1 : 1;
    return sign * compare(a, b) || collator.compare(a.name, b.name);
  });
}

export function searchNodes(
  index: TreeIndex,
  nodes: readonly DocumentNode[],
  text: string,
  limit = 30,
): DocumentNode[] {
  const needle = text.trim().toLowerCase();
  if (!needle) return [];
  return nodes
    .filter((node) => {
      if (!isLive(index, node)) return false;
      const haystack = [node.name, ...node.tags, node.kind === "file" ? (node.description ?? "") : ""];
      return haystack.some((value) => value.toLowerCase().includes(needle));
    })
    .sort((a, b) => {
      const aStarts = a.name.toLowerCase().startsWith(needle) ? 0 : 1;
      const bStarts = b.name.toLowerCase().startsWith(needle) ? 0 : 1;
      return aStarts - bStarts || Date.parse(b.updatedAt) - Date.parse(a.updatedAt);
    })
    .slice(0, limit);
}

export function collectTags(nodes: readonly DocumentNode[]): string[] {
  return [...new Set(nodes.flatMap((node) => node.tags))].sort(collator.compare);
}

// recents and trash read newest first, everything else by name
export function defaultQueryFor(scope: Scope): FileQuery {
  return scope.type === "recents" || scope.type === "trash"
    ? { ...DEFAULT_QUERY, sortKey: "updatedAt", sortDirection: "desc" }
    : DEFAULT_QUERY;
}
