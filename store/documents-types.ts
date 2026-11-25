import type { Permission } from "@/config/roles";
import type { TreeIndex } from "@/lib/documents/tree";
import type {
  ActivityAction,
  ActivityEntry,
  DocumentNode,
  DocumentStatus,
  FileNode,
  LinkShare,
  Member,
  ShareEntry,
} from "@/types/document";

export interface NewFile {
  parentId: string | null;
  name: string;
  size: number;
  mime: string;
}

/** Actions backed by an optional module. Without one they do nothing. */
export interface ModuleActions {
  addVersion: (fileId: string, size: number, note?: string) => void;
  restoreVersion: (fileId: string, versionId: string) => void;
  setStatus: (id: string, status: DocumentStatus, note?: string) => boolean;
  setShares: (id: string, shares: ShareEntry[], link: LinkShare) => void;
}

export interface CoreActions {
  hydrate: () => Promise<void>;
  resetDemo: () => Promise<void>;
  createFolder: (parentId: string | null, name: string) => string | null;
  addFile: (input: NewFile) => FileNode | null;
  rename: (id: string, name: string) => boolean;
  move: (ids: string[], targetId: string | null) => number;
  trash: (ids: string[]) => void;
  restore: (ids: string[]) => void;
  deleteForever: (ids: string[]) => void;
  emptyTrash: () => void;
  toggleStar: (ids: string[]) => void;
  setTags: (id: string, tags: string[]) => void;
}

export interface DocumentsData {
  nodes: DocumentNode[];
  index: TreeIndex;
  activity: ActivityEntry[];
  hydrated: boolean;
}

export type DocumentsState = DocumentsData & CoreActions & ModuleActions;

export interface Change {
  upsert?: DocumentNode[];
  remove?: string[];
  log?: ActivityEntry[];
}

/** What a slice needs to change documents the same way the core actions do. */
export interface SliceContext {
  nodeOf: (id: string) => DocumentNode | undefined;
  currentMember: () => Member;
  allowed: (permission: Permission) => boolean;
  entry: (action: ActivityAction, node: DocumentNode, detail?: string) => ActivityEntry;
  touch: <T extends DocumentNode>(node: T, patch?: Partial<T>) => T;
  commit: (change: Change) => void;
}

export type DocumentsSliceFactory = (context: SliceContext) => Partial<ModuleActions>;
