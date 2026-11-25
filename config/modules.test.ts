import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { test } from "node:test";
import { MODULE_IDS } from "./module-ids.ts";

const root = join(import.meta.dirname, "..");
const registry = readFileSync(join(root, "config/modules.ts"), "utf8");

test("every module of the registry has an entry point", () => {
  for (const id of MODULE_IDS) {
    assert.ok(existsSync(join(root, "modules", id, "index.tsx")), `modules/${id}/index.tsx is missing`);
    assert.match(registry, new RegExp(`from "@/modules/${id}"`), `config/modules.ts does not import ${id}`);
  }
});

test("entry points export moduleDef and Page", () => {
  for (const id of MODULE_IDS) {
    const source = readFileSync(join(root, "modules", id, "index.tsx"), "utf8");
    assert.match(source, /export (const|\{[^}]*\bmoduleDef\b)/, `${id} does not export moduleDef`);
    assert.match(source, /\bPage\b/, `${id} does not export Page`);
  }
});
