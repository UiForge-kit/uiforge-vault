import { FolderShared01Icon } from "@hugeicons/core-free-icons";
import { ProLocked } from "@/components/pro/pro-locked";
import type { ModuleDef } from "@/config/modules";

export const moduleDef: ModuleDef = {
  id: "sharing",
  tier: "pro",
  locked: true,
  label: "Partagés",
  nav: { href: "/shared", icon: FolderShared01Icon, group: "main", order: 50 },
};

export function Page() {
  return <ProLocked feature="sharing" />;
}
