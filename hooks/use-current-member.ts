"use client";

import { can } from "@/lib/documents/permissions";
import { getMember } from "@/lib/mock/members";
import { usePreferencesStore } from "@/store/preferences-store";
import type { Permission } from "@/config/roles";

export function useCurrentMember() {
  const memberId = usePreferencesStore((state) => state.currentMemberId);
  const member = getMember(memberId);
  return { member, can: (permission: Permission) => can(member.role, permission) };
}
