// Flat tree: a node only knows its parentId. Everything here works on an index
// rebuilt whenever the data changes, so selectors stay pure and testable without React.
import type { DocumentNode, FolderNode } from "../../types/document.ts";

export interface TreeIndex {
  byId: Map<string, DocumentNode>;
  children: Map<string | null, DocumentNode[]>;
}

export function buildIndex(nodes: readonly DocumentNode[]): TreeIndex {
  const byId = new Map<string, DocumentNode>();
  const children = new Map<string | null, DocumentNode[]>();
  for (const node of nodes) {
    byId.set(node.id, node);
    const siblings = children.get(node.parentId);
    if (siblings) siblings.push(node);
    else children.set(node.parentId, [node]);
  }
  return { byId, children };
}

export function ancestors(index: TreeIndex, id: string): FolderNode[] {
  const chain: FolderNode[] = [];
  const seen = new Set<string>([id]);
  let current = index.byId.get(id)?.parentId ?? null;
  while (current && !seen.has(current)) {
    seen.add(current);
    const parent = index.byId.get(current);
    if (!parent || parent.kind !== "folder") break;
    chain.unshift(parent);
    current = parent.parentId;
  }
  return chain;
}

// a node is live while neither it nor any ancestor is trashed
export function isLive(index: TreeIndex, node: DocumentNode): boolean {
  if (node.trashedAt) return false;
  return ancestors(index, node.id).every((folder) => !folder.trashedAt);
}

export function liveChildren(index: TreeIndex, parentId: string | null): DocumentNode[] {
  return (index.children.get(parentId) ?? []).filter((node) => !node.trashedAt);
}

export function descendantIds(index: TreeIndex, id: string): string[] {
  const result: string[] = [];
  const stack = [id];
  while (stack.length > 0) {
    const current = stack.pop() as string;
    for (const child of index.children.get(current) ?? []) {
      result.push(child.id);
      if (child.kind === "folder") stack.push(child.id);
    }
  }
  return result;
}

export function canMoveInto(index: TreeIndex, movedId: string, targetId: string | null): boolean {
  if (targetId === null) return true;
  const target = index.byId.get(targetId);
  if (!target || target.kind !== "folder") return false;
  return targetId !== movedId && !descendantIds(index, movedId).includes(targetId);
}

export function uniqueName(name: string, siblings: readonly DocumentNode[], ignoreId?: string): string {
  const taken = new Set(
    siblings.filter((node) => node.id !== ignoreId && !node.trashedAt).map((node) => node.name.toLowerCase()),
  );
  if (!taken.has(name.toLowerCase())) return name;

  const dot = name.lastIndexOf(".");
  const base = dot > 0 ? name.slice(0, dot) : name;
  const extension = dot > 0 ? name.slice(dot) : "";
  for (let n = 2; ; n += 1) {
    const candidate = `${base} (${n})${extension}`;
    if (!taken.has(candidate.toLowerCase())) return candidate;
  }
}
