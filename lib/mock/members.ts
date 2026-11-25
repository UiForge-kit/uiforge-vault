import type { Member } from "@/types/document";

export const MEMBERS: Member[] = [
  { id: "m_awa", name: "Awa Diallo", email: "awa.diallo@example.com", role: "admin" },
  { id: "m_noah", name: "Noah Mbemba", email: "noah.mbemba@example.com", role: "editor" },
  { id: "m_lea", name: "Léa Moreau", email: "lea.moreau@example.com", role: "reviewer" },
  { id: "m_samuel", name: "Samuel Okoro", email: "samuel.okoro@example.com", role: "editor" },
  { id: "m_ines", name: "Inès Kabongo", email: "ines.kabongo@example.com", role: "viewer" },
  { id: "m_marc", name: "Marc Dupont", email: "marc.dupont@example.com", role: "editor" },
];

export const DEFAULT_MEMBER_ID = "m_awa";

export function getMember(id: string): Member {
  return MEMBERS.find((member) => member.id === id) ?? MEMBERS[0];
}
