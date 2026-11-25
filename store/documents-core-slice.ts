import { createId } from "@/lib/id";
import { sanitizeName, validateFile } from "@/lib/documents/names";
import { storageUsage } from "@/lib/documents/stats";
import { ancestors, canMoveInto, descendantIds, liveChildren, uniqueName } from "@/lib/documents/tree";
import { repository } from "@/lib/repository";
import type { CoreActions, DocumentsState, SliceContext } from "@/store/documents-types";
import type { ActivityEntry, DocumentNode, DocumentsSnapshot, FileNode } from "@/types/document";

interface CoreDeps {
  get: () => DocumentsState;
  load: (nodes: DocumentNode[], activity: ActivityEntry[]) => void;
  createSeed: () => DocumentsSnapshot;
}

export function createCoreActions(
  { nodeOf, currentMember, allowed, entry, touch, commit }: SliceContext,
  { get, load, createSeed }: CoreDeps,
): CoreActions {
  return {
    async hydrate() {
      if (get().hydrated) return;
      const stored = await repository.load();
      if (stored) return load(stored.nodes, stored.activity);
      const seed = createSeed();
      await repository.replaceAll(seed);
      load(seed.nodes, seed.activity);
    },

    async resetDemo() {
      const seed = createSeed();
      await repository.replaceAll(seed);
      load(seed.nodes, seed.activity);
    },

    createFolder(parentId, rawName) {
      const name = sanitizeName(rawName);
      if (!name || !allowed("edit")) return null;
      const now = new Date().toISOString();
      const folder: DocumentNode = {
        id: createId("d"),
        kind: "folder",
        name: uniqueName(name, liveChildren(get().index, parentId)),
        parentId,
        ownerId: currentMember().id,
        createdAt: now,
        updatedAt: now,
        starred: false,
        trashedAt: null,
        shares: [],
        link: { enabled: false, role: "viewer" },
        tags: [],
      };
      commit({ upsert: [folder], log: [entry("create", folder)] });
      return folder.id;
    },

    addFile({ parentId, name: rawName, size, mime }) {
      const name = sanitizeName(rawName);
      if (!name || !allowed("upload")) return null;
      // Same checks as the upload queue: limits hold even if the UI is bypassed.
      if (validateFile({ name, size }, storageUsage(get().nodes).total)) return null;
      const now = new Date().toISOString();
      const id = createId("f");
      const file: FileNode = {
        id,
        kind: "file",
        name: uniqueName(name, liveChildren(get().index, parentId)),
        parentId,
        ownerId: currentMember().id,
        createdAt: now,
        updatedAt: now,
        starred: false,
        trashedAt: null,
        shares: [],
        link: { enabled: false, role: "viewer" },
        tags: [],
        mime: mime || "application/octet-stream",
        size,
        status: "draft",
        versions: [{ id: `${id}_v1`, number: 1, size, createdAt: now, authorId: currentMember().id, note: "Version initiale" }],
      };
      commit({ upsert: [file], log: [entry("upload", file)] });
      return file;
    },

    rename(id, rawName) {
      const node = nodeOf(id);
      const name = sanitizeName(rawName);
      if (!node || !name || !allowed("edit")) return false;
      const unique = uniqueName(name, liveChildren(get().index, node.parentId), id);
      if (unique === node.name) return true;
      commit({ upsert: [touch(node, { name: unique })], log: [entry("rename", { ...node, name: unique }, `Ancien nom : ${node.name}`)] });
      return true;
    },

    move(ids, targetId) {
      if (!allowed("edit")) return 0;
      const { index } = get();
      const target = targetId ? index.byId.get(targetId) : null;
      const moved = ids
        .map((id) => index.byId.get(id))
        .filter((node): node is DocumentNode => !!node && node.parentId !== targetId && canMoveInto(index, node.id, targetId));
      if (!moved.length) return 0;
      const siblings = liveChildren(index, targetId);
      commit({
        upsert: moved.map((node) => touch(node, { parentId: targetId, name: uniqueName(node.name, siblings, node.id) })),
        log: moved.map((node) => entry("move", node, `Vers ${target?.name ?? "la racine"}`)),
      });
      return moved.length;
    },

    trash(ids) {
      if (!allowed("delete")) return;
      const now = new Date().toISOString();
      const nodes = ids.map(nodeOf).filter((node): node is DocumentNode => !!node && !node.trashedAt);
      commit({ upsert: nodes.map((node) => ({ ...node, trashedAt: now })), log: nodes.map((node) => entry("trash", node)) });
    },

    restore(ids) {
      if (!allowed("delete")) return;
      const { index } = get();
      const nodes = ids.map(nodeOf).filter((node): node is DocumentNode => !!node && !!node.trashedAt);
      commit({
        // original folder is trashed too: restore to the root
        upsert: nodes.map((node) => {
          const orphan = ancestors(index, node.id).some((folder) => folder.trashedAt);
          return touch(node, { trashedAt: null, parentId: orphan ? null : node.parentId });
        }),
        log: nodes.map((node) => entry("restore", node)),
      });
    },

    deleteForever(ids) {
      if (!allowed("empty-trash")) return;
      const { index } = get();
      const roots = ids.map(nodeOf).filter((node): node is DocumentNode => !!node);
      const remove = [...new Set(roots.flatMap((node) => [node.id, ...descendantIds(index, node.id)]))];
      commit({ remove, log: roots.map((node) => entry("delete", node)) });
    },

    emptyTrash() {
      get().deleteForever(get().nodes.filter((node) => node.trashedAt).map((node) => node.id));
    },

    toggleStar(ids) {
      const nodes = ids.map(nodeOf).filter((node): node is DocumentNode => !!node);
      // everything already starred: unstar, otherwise star the rest
      const next = !nodes.every((node) => node.starred);
      commit({ upsert: nodes.map((node) => ({ ...node, starred: next })), log: nodes.map((node) => entry("star", node, next ? "Ajouté aux favoris" : "Retiré des favoris")) });
    },

    setTags(id, tags) {
      const node = nodeOf(id);
      if (!node || !allowed("edit")) return;
      // tags are lowercased, deduped and capped at 12
      const clean = [...new Set(tags.map((tag) => tag.trim().toLowerCase()).filter(Boolean))].slice(0, 12);
      commit({ upsert: [touch(node, { tags: clean })], log: [entry("tag", node, clean.join(", ") || "Aucun tag")] });
    },
  };
}
