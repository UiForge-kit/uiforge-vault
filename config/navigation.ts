import { Delete02Icon, Folder01Icon, Clock01Icon, Settings01Icon, StarIcon } from "@hugeicons/core-free-icons";
import { MODULES, type ModuleNav, type NavGroup } from "./modules";
import type { Permission } from "./roles";

export interface NavItem {
  id: string;
  label: string;
  href: string;
  icon: ModuleNav["icon"];
  order: number;
  group: NavGroup;
  requires?: Permission;
  /** Placeholder only: shown with a Pro badge, excluded from the sitemap. */
  locked?: boolean;
  useBadge?: ModuleNav["useBadge"];
}

const CORE_NAV: NavItem[] = [
  { id: "files", label: "Tous les fichiers", href: "/files", icon: Folder01Icon, group: "main", order: 20 },
  { id: "recents", label: "Récents", href: "/recents", icon: Clock01Icon, group: "main", order: 30 },
  { id: "favorites", label: "Favoris", href: "/favorites", icon: StarIcon, group: "main", order: 40 },
  { id: "trash", label: "Corbeille", href: "/trash", icon: Delete02Icon, group: "workflow", order: 90 },
];

export const SETTINGS_NAV = {
  id: "settings",
  label: "Paramètres",
  href: "/settings",
  icon: Settings01Icon,
} as const;

export function navItems(group: NavGroup): NavItem[] {
  const fromModules = MODULES.flatMap((def): NavItem[] =>
    def.nav ? [{ ...def.nav, id: def.id, label: def.label, locked: def.locked }] : [],
  );
  return [...CORE_NAV, ...fromModules].filter((item) => item.group === group).sort((a, b) => a.order - b.order);
}
