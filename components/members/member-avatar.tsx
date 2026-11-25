import { initialsOf } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { Member } from "@/types/document";

// five hues from the chart tokens, so avatars follow the active theme
const TONES = ["var(--chart-1)", "var(--chart-2)", "var(--chart-3)", "var(--chart-4)", "var(--warning)"];

function toneOf(id: string): string {
  let hash = 0;
  for (const char of id) hash = (hash * 31 + char.charCodeAt(0)) >>> 0;
  return TONES[hash % TONES.length];
}

export function MemberAvatar({ member, className }: { member: Member; className?: string }) {
  const tone = toneOf(member.id);
  return (
    <span
      title={member.name}
      className={cn("grid size-7 shrink-0 place-items-center rounded-full text-[0.625rem] font-semibold", className)}
      style={{
        backgroundColor: `color-mix(in oklch, ${tone} 22%, var(--surface))`,
        color: `color-mix(in oklch, ${tone} 70%, var(--foreground))`,
      }}
    >
      {initialsOf(member.name)}
    </span>
  );
}

export function AvatarStack({ members, max = 3 }: { members: Member[]; max?: number }) {
  const shown = members.slice(0, max);
  const rest = members.length - shown.length;
  return (
    <span className="flex items-center">
      {shown.map((member, index) => (
        <MemberAvatar
          key={member.id}
          member={member}
          className={cn("ring-surface size-6 ring-2", index > 0 && "-ml-1.5")}
        />
      ))}
      {rest > 0 && (
        <span className="bg-muted text-muted-foreground ring-surface -ml-1.5 grid size-6 place-items-center rounded-full text-[0.625rem] font-medium ring-2">
          +{rest}
        </span>
      )}
    </span>
  );
}
