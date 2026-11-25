import { ProLocked } from "@/components/pro/pro-locked";
import type { ModuleDef } from "@/config/modules";

export const moduleDef: ModuleDef = {
  id: "roles",
  tier: "pro",
  locked: true,
  label: "Rôles",
  settings: { id: "roles", label: "Rôles", Component: Page },
};

export function Page() {
  return <ProLocked feature="roles" />;
}
