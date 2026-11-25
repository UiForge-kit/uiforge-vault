import { Activity01Icon } from "@hugeicons/core-free-icons";
import { ProLocked } from "@/components/pro/pro-locked";
import type { ModuleDef } from "@/config/modules";

export const moduleDef: ModuleDef = {
  id: "activity",
  tier: "pro",
  locked: true,
  label: "Journal d'activité",
  nav: { href: "/activity", icon: Activity01Icon, group: "workflow", order: 70, requires: "view-audit" },
};

export function Page() {
  return <ProLocked feature="activity" />;
}
