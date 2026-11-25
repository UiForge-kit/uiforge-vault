import { redirect } from "next/navigation";
import type { ModuleDef } from "@/config/modules";

// No home page without the module: "/" sends people to the explorer.
export const moduleDef: ModuleDef = {
  id: "dashboard",
  tier: "pro",
  locked: true,
  label: "Tableau de bord",
};

export function Page(): never {
  redirect("/files");
}
