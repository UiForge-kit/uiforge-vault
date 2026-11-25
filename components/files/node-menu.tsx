"use client";

import {
  Delete02Icon,
  Download04Icon,
  InformationCircleIcon,
  Move01Icon,
  MoreVerticalIcon,
  PencilEdit02Icon,
  RepeatIcon,
  Share08Icon,
  StarIcon,
  StarOffIcon,
} from "@hugeicons/core-free-icons";
import { Icon } from "@/components/icon";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useNodeActions } from "@/hooks/use-node-actions";
import type { DocumentNode } from "@/types/document";

export function NodeMenu({ node, className }: { node: DocumentNode; className?: string }) {
  const actions = useNodeActions();
  const canEdit = actions.can("edit");

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={<Button variant="ghost" size="icon-sm" className={className} aria-label={`Actions pour ${node.name}`} />}
      >
        <Icon icon={MoreVerticalIcon} size={16} />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-52">
        <DropdownMenuItem onClick={() => actions.details(node)}>
          <Icon icon={InformationCircleIcon} size={15} /> Détails
        </DropdownMenuItem>

        {node.trashedAt ? (
          <>
            {actions.can("delete") && (
              <DropdownMenuItem onClick={() => actions.restore([node.id])}>
                <Icon icon={RepeatIcon} size={15} /> Restaurer
              </DropdownMenuItem>
            )}
            {actions.can("empty-trash") && (
              <DropdownMenuItem variant="destructive" onClick={() => actions.remove([node.id])}>
                <Icon icon={Delete02Icon} size={15} /> Supprimer définitivement
              </DropdownMenuItem>
            )}
          </>
        ) : (
          <>
            {actions.can("share") && (
              <DropdownMenuItem onClick={() => actions.share(node)}>
                <Icon icon={Share08Icon} size={15} /> Partager
              </DropdownMenuItem>
            )}
            <DropdownMenuItem onClick={() => actions.star([node.id])}>
              <Icon icon={node.starred ? StarOffIcon : StarIcon} size={15} />
              {node.starred ? "Retirer des favoris" : "Ajouter aux favoris"}
            </DropdownMenuItem>
            {node.kind === "file" && (
              <DropdownMenuItem onClick={() => actions.download(node)}>
                <Icon icon={Download04Icon} size={15} /> Télécharger
              </DropdownMenuItem>
            )}
            {canEdit && (
              <>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={() => actions.rename(node)}>
                  <Icon icon={PencilEdit02Icon} size={15} /> Renommer
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => actions.move([node.id])}>
                  <Icon icon={Move01Icon} size={15} /> Déplacer
                </DropdownMenuItem>
              </>
            )}
            {actions.can("delete") && (
              <>
                <DropdownMenuSeparator />
                <DropdownMenuItem variant="destructive" onClick={() => actions.trash([node.id])}>
                  <Icon icon={Delete02Icon} size={15} /> Mettre à la corbeille
                </DropdownMenuItem>
              </>
            )}
          </>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
