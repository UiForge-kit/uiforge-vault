import { MemberAvatar } from "@/components/members/member-avatar";
import { getMember } from "@/lib/mock/members";
import { formatBytes } from "@/lib/format";
import type { DocumentNode } from "@/types/document";

export const sizeLabel = (node: DocumentNode) => (node.kind === "file" ? formatBytes(node.size) : "—");

export function OwnerCell({ ownerId }: { ownerId: string }) {
  const owner = getMember(ownerId);
  return (
    <span className="flex min-w-0 items-center gap-2">
      <MemberAvatar member={owner} className="size-6" />
      <span className="truncate text-xs">{owner.name}</span>
    </span>
  );
}

export function TagList({ tags, max = 2 }: { tags: string[]; max?: number }) {
  if (!tags.length) return null;
  return (
    <span className="flex gap-1">
      {tags.slice(0, max).map((tag) => (
        <span key={tag} className="bg-muted text-muted-foreground rounded-md px-1.5 py-px text-[0.625rem] font-medium">
          {tag}
        </span>
      ))}
      {tags.length > max && <span className="text-muted-foreground text-[0.625rem]">+{tags.length - max}</span>}
    </span>
  );
}
