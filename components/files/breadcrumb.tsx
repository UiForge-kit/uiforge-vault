import Link from "next/link";
import { ArrowRight01Icon } from "@hugeicons/core-free-icons";
import { Icon } from "@/components/icon";
import type { FolderNode } from "@/types/document";

export function Breadcrumb({ trail }: { trail: FolderNode[] }) {
  return (
    <nav aria-label="Fil d'Ariane" className="text-muted-foreground flex flex-wrap items-center gap-1 text-sm">
      <Link href="/files" className="hover:text-foreground transition-colors">
        Tous les fichiers
      </Link>
      {trail.map((folder) => (
        <span key={folder.id} className="flex items-center gap-1">
          <Icon icon={ArrowRight01Icon} size={13} />
          <Link href={`/files/${folder.id}`} className="hover:text-foreground max-w-40 truncate transition-colors">
            {folder.name}
          </Link>
        </span>
      ))}
    </nav>
  );
}
