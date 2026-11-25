export type MemberRole = "admin" | "editor" | "reviewer" | "viewer";

export interface Member {
  id: string;
  name: string;
  email: string;
  role: MemberRole;
}

export type DocumentStatus = "draft" | "in_review" | "approved" | "rejected";

export type FileCategory =
  | "document"
  | "pdf"
  | "spreadsheet"
  | "presentation"
  | "image"
  | "video"
  | "audio"
  | "archive"
  | "code"
  | "other";

export type ShareRole = "viewer" | "editor";

export interface ShareEntry {
  memberId: string;
  role: ShareRole;
}

export interface LinkShare {
  enabled: boolean;
  role: ShareRole;
}

interface NodeBase {
  id: string;
  name: string;
  /** `null` for the workspace root. */
  parentId: string | null;
  ownerId: string;
  createdAt: string;
  updatedAt: string;
  starred: boolean;
  /** Set on the deleted node only, not on its descendants. */
  trashedAt: string | null;
  shares: ShareEntry[];
  link: LinkShare;
  tags: string[];
}

export interface FolderNode extends NodeBase {
  kind: "folder";
}

export interface FileVersion {
  id: string;
  number: number;
  size: number;
  createdAt: string;
  authorId: string;
  note?: string;
}

export interface FileNode extends NodeBase {
  kind: "file";
  mime: string;
  size: number;
  status: DocumentStatus;
  /** Newest first. */
  versions: FileVersion[];
  description?: string;
  reviewNote?: string;
}

export type DocumentNode = FolderNode | FileNode;

export type ActivityAction =
  | "create"
  | "upload"
  | "rename"
  | "move"
  | "trash"
  | "restore"
  | "delete"
  | "share"
  | "status"
  | "version"
  | "tag"
  | "star";

export interface ActivityEntry {
  id: string;
  at: string;
  actorId: string;
  action: ActivityAction;
  nodeId: string;
  nodeName: string;
  detail?: string;
}

export interface DocumentsSnapshot {
  nodes: DocumentNode[];
  activity: ActivityEntry[];
}
