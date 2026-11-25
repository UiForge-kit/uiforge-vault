import assert from "node:assert/strict";
import { test } from "node:test";
import type { DocumentNode, FileNode, FolderNode } from "../../types/document.ts";
import { LIMITS } from "../../config/limits.ts";
import { sanitizeName, validateFile } from "./names.ts";
import { applyQuery, DEFAULT_QUERY, searchNodes, selectScope } from "./query.ts";
import { ancestors, buildIndex, canMoveInto, descendantIds, isLive, uniqueName } from "./tree.ts";

const base = {
  ownerId: "m1",
  createdAt: "2026-01-01T00:00:00.000Z",
  updatedAt: "2026-01-01T00:00:00.000Z",
  starred: false,
  trashedAt: null,
  shares: [],
  link: { enabled: false, role: "viewer" as const },
  tags: [],
};
const folder = (id: string, name: string, parentId: string | null, extra: Partial<FolderNode> = {}): FolderNode => ({
  ...base, id, name, parentId, kind: "folder", ...extra,
});
const file = (id: string, name: string, parentId: string | null, extra: Partial<FileNode> = {}): FileNode => ({
  ...base, id, name, parentId, kind: "file", mime: "application/pdf", size: 10, status: "draft", versions: [], ...extra,
});

const nodes: DocumentNode[] = [
  folder("a", "A", null),
  folder("b", "B", "a"),
  file("f1", "rapport.pdf", "b"),
  file("f2", "budget.xlsx", "a", { updatedAt: "2026-02-01T00:00:00.000Z" }),
];
const index = buildIndex(nodes);

test("ancestors et descendants", () => {
  assert.deepEqual(ancestors(index, "f1").map((n) => n.id), ["a", "b"]);
  assert.deepEqual(descendantIds(index, "a").sort(), ["b", "f1", "f2"]);
});

test("un dossier à la corbeille masque ses descendants", () => {
  const trashed = buildIndex(nodes.map((n) => (n.id === "a" ? { ...n, trashedAt: "x" } : n)));
  assert.equal(isLive(trashed, trashed.byId.get("f1") as DocumentNode), false);
  assert.equal(selectScope(trashed, [...trashed.byId.values()], { type: "trash" }, "m1").length, 1);
});

test("déplacement : pas dans soi-même ni dans un descendant", () => {
  assert.equal(canMoveInto(index, "a", "b"), false);
  assert.equal(canMoveInto(index, "a", "a"), false);
  assert.equal(canMoveInto(index, "f1", "a"), true);
  assert.equal(canMoveInto(index, "f1", "f2"), false);
});

test("uniqueName garde l'extension", () => {
  assert.equal(uniqueName("rapport.pdf", [nodes[2]]), "rapport (2).pdf");
  assert.equal(uniqueName("nouveau.pdf", [nodes[2]]), "nouveau.pdf");
});

test("tri : dossiers d'abord, filtres par type", () => {
  const listed = applyQuery(nodes.filter((n) => n.parentId === "a"), DEFAULT_QUERY);
  assert.deepEqual(listed.map((n) => n.id), ["b", "f2"]);
  assert.deepEqual(applyQuery(nodes, { ...DEFAULT_QUERY, category: "pdf" }).map((n) => n.id), ["f1"]);
});

test("recherche globale", () => {
  assert.deepEqual(searchNodes(index, nodes, "budg").map((n) => n.id), ["f2"]);
  assert.deepEqual(searchNodes(index, nodes, "  "), []);
});

test("noms et validation d'upload", () => {
  assert.equal(sanitizeName("../../etc/passwd"), "....etcpasswd");
  assert.equal(sanitizeName("  .. "), null);
  assert.equal(validateFile({ name: "setup.exe", size: 10 }), "blocked-type");
  assert.equal(validateFile({ name: "a.pdf", size: 0 }), "empty");
  assert.equal(validateFile({ name: "a.pdf", size: 999_999_999 }), "too-large");
  assert.equal(validateFile({ name: "a.pdf", size: 10 }), null);
});

test("limites de taille et de quota", () => {
  assert.equal(validateFile({ name: "a.pdf", size: LIMITS.maxFileSize }), null);
  assert.equal(validateFile({ name: "a.pdf", size: LIMITS.maxFileSize + 1 }), "too-large");
  assert.equal(validateFile({ name: "a.pdf", size: 10 }, LIMITS.storageQuotaBytes - 10), null);
  assert.equal(validateFile({ name: "a.pdf", size: 10 }, LIMITS.storageQuotaBytes - 9), "quota-exceeded");
});
