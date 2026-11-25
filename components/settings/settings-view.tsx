"use client";

import { useSearchParams } from "next/navigation";
import { AppearanceSection } from "@/components/settings/appearance-section";
import { ShortcutsSection } from "@/components/settings/shortcuts-section";
import { StorageSection } from "@/components/settings/storage-section";
import { PageHeader } from "@/components/page-header";
import { ProBadge } from "@/components/pro/pro-locked";
import { MODULES } from "@/config/modules";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

interface Section {
  id: string;
  label: string;
  Component: React.ComponentType;
  locked?: boolean;
}

// Module sections sit right after the appearance tab.
function sections(): Section[] {
  const fromModules = MODULES.flatMap((def): Section[] =>
    def.settings ? [{ ...def.settings, locked: def.locked }] : [],
  );
  return [
    { id: "apparence", label: "Apparence", Component: AppearanceSection },
    ...fromModules,
    { id: "stockage", label: "Stockage", Component: StorageSection },
    { id: "raccourcis", label: "Raccourcis", Component: ShortcutsSection },
  ];
}

export function SettingsView() {
  const requested = useSearchParams().get("section");
  const list = sections();
  const initial = list.some((s) => s.id === requested) ? (requested as string) : "apparence";

  return (
    <>
      <PageHeader title="Paramètres" description="Apparence, rôles de démonstration, stockage et raccourcis." />
      <Tabs defaultValue={initial}>
        <TabsList className="h-auto flex-wrap">
          {list.map((s) => (
            <TabsTrigger key={s.id} value={s.id} className="gap-1.5">
              {s.label}
              {s.locked && <ProBadge />}
            </TabsTrigger>
          ))}
        </TabsList>
        {list.map(({ id, Component }) => (
          <TabsContent key={id} value={id} className="pt-2"><Component /></TabsContent>
        ))}
      </Tabs>
    </>
  );
}
