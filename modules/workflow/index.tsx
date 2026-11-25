import { CheckmarkBadge01Icon } from "@hugeicons/core-free-icons";
import { ProLocked } from "@/components/pro/pro-locked";
import type { ModuleDef } from "@/config/modules";

export const moduleDef: ModuleDef = {
  id: "workflow",
  tier: "pro",
  locked: true,
  label: "Approbations",
  nav: { href: "/approvals", icon: CheckmarkBadge01Icon, group: "workflow", order: 60 },
};

export function Page() {
  return <ProLocked feature="workflow" />;
}
