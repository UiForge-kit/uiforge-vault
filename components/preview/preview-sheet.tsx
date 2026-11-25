"use client";

import { Download04Icon, StarIcon } from "@hugeicons/core-free-icons";
import { FileIcon } from "@/components/files/file-icon";
import { NodeMenu } from "@/components/files/node-menu";
import { Icon } from "@/components/icon";
import { DetailsTab } from "@/components/preview/details-tab";
import { PreviewVisual } from "@/components/preview/preview-visual";
import { PreviewPanel } from "@/components/pro/module-slots";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetDescription, SheetTitle } from "@/components/ui/sheet";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { MODULES } from "@/config/modules";
import { useNodeActions } from "@/hooks/use-node-actions";
import { formatBytes } from "@/lib/format";
import { cn } from "@/lib/utils";
import { useDocumentsStore } from "@/store/documents-store";
import { useUIStore } from "@/store/ui-store";

const previewTabs = () => MODULES.flatMap((def) => def.previewTabs ?? []);

export function PreviewSheet() {
  const { previewId, setPreview } = useUIStore();
  const node = useDocumentsStore((state) => (previewId ? state.index.byId.get(previewId) : undefined));
  const actions = useNodeActions();
  const tabs = previewTabs();

  return (
    <Sheet open={!!node} onOpenChange={(open) => !open && setPreview(null)}>
      <SheetContent showCloseButton={false} className="w-full gap-0 p-0 sm:max-w-md">
        {node && (
          <>
            <header className="border-border flex items-start gap-3 border-b p-4">
              <FileIcon node={node} />
              <div className="min-w-0 flex-1">
                <SheetTitle className="truncate text-base font-medium">{node.name}</SheetTitle>
                <SheetDescription className="text-xs" data-numeric>
                  {node.kind === "file" ? formatBytes(node.size) : "Dossier"}
                  {node.trashedAt ? " · dans la corbeille" : ""}
                </SheetDescription>
              </div>
              <Button variant="ghost" size="icon-sm" aria-label="Favori" aria-pressed={node.starred} onClick={() => actions.star([node.id])}>
                <Icon icon={StarIcon} size={16} className={cn(node.starred && "text-warning fill-current")} />
              </Button>
              {node.kind === "file" && (
                <Button variant="ghost" size="icon-sm" aria-label="Télécharger" onClick={() => actions.download(node)}>
                  <Icon icon={Download04Icon} size={16} />
                </Button>
              )}
              <NodeMenu node={node} />
            </header>

            <div className="scrollbar-slim grid flex-1 content-start gap-5 overflow-y-auto p-4">
              <PreviewVisual node={node} />
              <PreviewPanel node={node} />

              <Tabs defaultValue="details">
                <TabsList>
                  <TabsTrigger value="details">Détails</TabsTrigger>
                  {tabs.filter((tab) => !tab.fileOnly || node.kind === "file").map((tab) => (
                    <TabsTrigger key={tab.id} value={tab.id}>{tab.label}</TabsTrigger>
                  ))}
                </TabsList>
                <TabsContent value="details" className="pt-3"><DetailsTab node={node} /></TabsContent>
                {tabs.filter((tab) => !tab.fileOnly || node.kind === "file").map(({ id, Component }) => (
                  <TabsContent key={id} value={id} className="pt-3"><Component node={node} /></TabsContent>
                ))}
              </Tabs>
            </div>
          </>
        )}
      </SheetContent>
    </Sheet>
  );
}
