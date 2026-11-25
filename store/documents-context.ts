import type { Permission } from "@/config/roles";
import { createId } from "@/lib/id";
import { buildIndex } from "@/lib/documents/tree";
import { can } from "@/lib/documents/permissions";
import { getMember } from "@/lib/mock/members";
import { repository } from "@/lib/repository";
import { usePreferencesStore } from "@/store/preferences-store";
import type { Change, DocumentsState, SliceContext } from "@/store/documents-types";

const currentMember = () => getMember(usePreferencesStore.getState().currentMemberId);

type Set = (partial: Partial<DocumentsState>) => void;
type Get = () => DocumentsState;

export function createSliceContext(setState: Set, getState: Get): SliceContext {
  const entry: SliceContext["entry"] = (action, node, detail) => ({
    id: createId("act"),
    at: new Date().toISOString(),
    actorId: currentMember().id,
    action,
    nodeId: node.id,
    nodeName: node.name,
    detail,
  });

  const touch: SliceContext["touch"] = (node, patch = {}) => ({
    ...node,
    ...patch,
    updatedAt: new Date().toISOString(),
  });

  const commit = ({ upsert = [], remove = [], log = [] }: Change) => {
    const changed = new Map(upsert.map((node) => [node.id, node]));
    const gone = new Set(remove);
    const known = new Set(getState().nodes.map((node) => node.id));
    const nodes = [
      ...getState().nodes.filter((node) => !gone.has(node.id)).map((node) => changed.get(node.id) ?? node),
      ...upsert.filter((node) => !known.has(node.id)),
    ];
    setState({ nodes, index: buildIndex(nodes), activity: [...log, ...getState().activity] });
    // in-memory state stays valid if the write fails, the session carries on
    void Promise.all([
      upsert.length ? repository.upsertNodes(upsert) : undefined,
      remove.length ? repository.removeNodes(remove) : undefined,
      log.length ? repository.appendActivity(log) : undefined,
    ]).catch(console.error);
  };

  return {
    nodeOf: (id) => getState().index.byId.get(id),
    currentMember,
    allowed: (permission: Permission) => can(currentMember().role, permission),
    entry,
    touch,
    commit,
  };
}
