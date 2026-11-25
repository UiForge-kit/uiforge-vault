import { ProLocked } from "@/components/pro/pro-locked";
import type { ModuleDef } from "@/config/modules";

export const moduleDef: ModuleDef = {
  id: "versions",
  tier: "pro",
  locked: true,
  label: "Versions",
};

export function Page() {
  return <ProLocked feature="versions" />;
}
