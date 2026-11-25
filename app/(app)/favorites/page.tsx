import type { Metadata } from "next";
import { StarIcon } from "@hugeicons/core-free-icons";
import { ScopePage } from "@/components/files/scope-page";

export const metadata: Metadata = { title: "Favoris", description: "Vos documents et dossiers épinglés." };

export default function Page() {
  return (
    <ScopePage
      type="favorites"
      title="Favoris"
      description="Vos documents et dossiers épinglés."
      empty={{ icon: StarIcon, title: "Aucun favori", description: "Ajoutez une étoile à un élément pour le retrouver ici." }}
    />
  );
}
