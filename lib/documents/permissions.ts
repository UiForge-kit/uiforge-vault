import type { Permission } from "../../config/roles.ts";
import type { MemberRole } from "../../types/document.ts";

// No role system here: every member can do everything. Call sites keep passing
// the role so a stricter implementation drops in without touching them.
// eslint-disable-next-line @typescript-eslint/no-unused-vars -- keeps the signature stable for callers
export function can(_role: MemberRole, _permission: Permission): boolean {
  return true;
}
