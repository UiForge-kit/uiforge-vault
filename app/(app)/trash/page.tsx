import type { Metadata } from "next";
import { Delete02Icon } from "@hugeicons/core-free-icons";
import { ScopePage } from "@/components/files/scope-page";

export const metadata: Metadata = { title: "Corbeille", description: "Les éléments supprimés restent récupérables jusqu'à ce que la corbeille soit vidée." };

export default function Page() {
  return (
    <ScopePage
      type="trash"
      title="Corbeille"
      description="Les éléments supprimés restent récupérables jusqu'à ce que la corbeille soit vidée."
      empty={{ icon: Delete02Icon, title: "La corbeille est vide", description: "Les éléments supprimés arriveront ici." }}
    />
  );
}
