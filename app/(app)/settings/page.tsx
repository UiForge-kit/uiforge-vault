import type { Metadata } from "next";
import { Suspense } from "react";
import { SettingsView } from "@/components/settings/settings-view";

export const metadata: Metadata = { title: "Paramètres", description: "Thème, police, rôles de démonstration, stockage et raccourcis clavier." };

export default function SettingsPage() {
  // useSearchParams needs a Suspense boundary for static rendering
  return (
    <Suspense>
      <SettingsView />
    </Suspense>
  );
}
