import type { Metadata } from "next";
import { Clock01Icon } from "@hugeicons/core-free-icons";
import { ScopePage } from "@/components/files/scope-page";

export const metadata: Metadata = { title: "Récents", description: "Les derniers fichiers modifiés ou ajoutés." };

export default function Page() {
  return (
    <ScopePage
      type="recents"
      title="Récents"
      description="Les derniers fichiers modifiés ou ajoutés."
      empty={{ icon: Clock01Icon, title: "Rien de récent", description: "Les fichiers que vous modifiez apparaîtront ici." }}
    />
  );
}
