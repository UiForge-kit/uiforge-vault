import {
  Doc01Icon,
  FileAudioIcon,
  FileImageIcon,
  FileVideoIcon,
  FileZipIcon,
  Folder01Icon,
  Pdf01Icon,
  Ppt01Icon,
  SourceCodeIcon,
  File01Icon,
  Xls01Icon,
} from "@hugeicons/core-free-icons";
import { Icon } from "@/components/icon";
import { getCategory } from "@/config/file-types";
import { fileCategory } from "@/lib/documents/query";
import { cn } from "@/lib/utils";
import type { DocumentNode, FileCategory } from "@/types/document";

const ICONS: Record<FileCategory, typeof File01Icon> = {
  document: Doc01Icon,
  pdf: Pdf01Icon,
  spreadsheet: Xls01Icon,
  presentation: Ppt01Icon,
  image: FileImageIcon,
  video: FileVideoIcon,
  audio: FileAudioIcon,
  archive: FileZipIcon,
  code: SourceCodeIcon,
  other: File01Icon,
};

const SIZES = {
  sm: { box: "size-8 rounded-lg", icon: 16 },
  md: { box: "size-10 rounded-xl", icon: 20 },
  lg: { box: "size-14 rounded-2xl", icon: 28 },
} as const;

export function TypeTile({
  type,
  size = "md",
  className,
}: {
  type: FileCategory | "folder";
  size?: keyof typeof SIZES;
  className?: string;
}) {
  const tone = type === "folder" ? "var(--warning)" : getCategory(type).chart;
  const icon = type === "folder" ? Folder01Icon : ICONS[type];

  return (
    <span
      aria-hidden
      className={cn("grid shrink-0 place-items-center", SIZES[size].box, className)}
      style={{
        backgroundColor: `color-mix(in oklch, ${tone} 16%, var(--surface))`,
        color: `color-mix(in oklch, ${tone} 75%, var(--foreground))`,
      }}
    >
      <Icon icon={icon} size={SIZES[size].icon} />
    </span>
  );
}

export function FileIcon({
  node,
  size,
  className,
}: {
  node: DocumentNode;
  size?: keyof typeof SIZES;
  className?: string;
}) {
  return <TypeTile type={node.kind === "folder" ? "folder" : fileCategory(node)} size={size} className={className} />;
}
