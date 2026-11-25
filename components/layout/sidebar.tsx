"use client";

import { useMemo } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Add01Icon, Folder01Icon, Search01Icon, Upload04Icon } from "@hugeicons/core-free-icons";
import { BrandMark } from "@/components/brand-mark";
import { Icon } from "@/components/icon";
import { NavLink } from "@/components/layout/nav-link";
import { StorageMeter } from "@/components/layout/storage-meter";
import { UserCard } from "@/components/layout/user-card";
import { Button } from "@/components/ui/button";
import { Kbd } from "@/components/ui/kbd";
import { navItems, type NavItem } from "@/config/navigation";
import { SITE } from "@/config/site";
import { useCurrentMember } from "@/hooks/use-current-member";
import { liveChildren } from "@/lib/documents/tree";
import { cn } from "@/lib/utils";
import { useDocumentsStore } from "@/store/documents-store";
import { useUIStore } from "@/store/ui-store";

const noBadge = () => undefined;

const isActive = (pathname: string, item: NavItem) =>
  item.href === "/" ? pathname === "/" : pathname === item.href || pathname.startsWith(`${item.href}/`);

/** A nav entry; the counter hook is fixed per item, so hook order never changes. */
function ItemLink({ item, active, onNavigate }: { item: NavItem; active: boolean; onNavigate: () => void }) {
  const useBadge = item.useBadge ?? noBadge;
  const badge = useBadge();
  return <NavLink item={item} active={active} badge={badge} locked={item.locked} onNavigate={onNavigate} />;
}

export function Sidebar() {
  const pathname = usePathname();
  const { can } = useCurrentMember();
  const index = useDocumentsStore((state) => state.index);
  const { setCommandOpen, setMobileNav, openDialog } = useUIStore();

  const spaces = useMemo(() => liveChildren(index, null).filter((node) => node.kind === "folder"), [index]);
  const close = () => setMobileNav(false);

  return (
    <nav aria-label="Navigation principale" className="flex h-full flex-col gap-3 p-3">
      <div className="flex items-center gap-2.5 px-1 pt-1">
        <BrandMark />
        <span className="font-display text-base font-semibold tracking-tight">{SITE.shortName}</span>
      </div>

      <button
        type="button"
        onClick={() => {
          close();
          setCommandOpen(true);
        }}
        className="border-border bg-surface text-muted-foreground hover:border-border-strong flex h-9 items-center gap-2 rounded-lg border px-2.5 text-[0.8125rem] transition-colors"
      >
        <Icon icon={Search01Icon} size={15} />
        <span className="flex-1 text-left">Rechercher</span>
        <Kbd keys={["mod", "K"]} />
      </button>

      {can("upload") && (
        <Button
          size="lg"
          className="bg-brand text-brand-foreground hover:bg-brand/90 h-9 justify-start gap-2 px-3"
          onClick={() => {
            close();
            openDialog({ type: "upload", parentId: null });
          }}
        >
          <Icon icon={Upload04Icon} size={16} />
          Téléverser
        </Button>
      )}

      <div className="scrollbar-slim -mx-1 flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto px-1">
        <div className="flex flex-col gap-0.5">
          {navItems("main").map((item) => (
            <ItemLink key={item.id} item={item} active={isActive(pathname, item)} onNavigate={close} />
          ))}
        </div>

        <div className="flex flex-col gap-0.5">
          <p className="label-caps px-2.5 pb-1">Workflow</p>
          {navItems("workflow").filter((item) => !item.requires || can(item.requires)).map((item) => (
            <ItemLink key={item.id} item={item} active={isActive(pathname, item)} onNavigate={close} />
          ))}
        </div>

        <div className="flex flex-col gap-0.5">
          <div className="flex items-center justify-between px-2.5 pb-1">
            <p className="label-caps">Espaces</p>
            {can("edit") && (
              <button
                type="button"
                aria-label="Nouvel espace"
                onClick={() => {
                  close();
                  openDialog({ type: "new-folder", parentId: null });
                }}
                className="text-muted-foreground hover:text-foreground"
              >
                <Icon icon={Add01Icon} size={14} />
              </button>
            )}
          </div>
          {spaces.map((space) => {
            const href = `/files/${space.id}`;
            const active = pathname === href;
            return (
              <Link
                key={space.id}
                href={href}
                onClick={close}
                className={cn(
                  "flex h-8 items-center gap-2.5 rounded-lg px-2.5 text-[0.8125rem] transition-colors",
                  active ? "text-foreground font-medium" : "text-muted-foreground hover:bg-surface/60 hover:text-foreground",
                )}
              >
                <Icon icon={Folder01Icon} size={16} />
                <span className="truncate">{space.name}</span>
              </Link>
            );
          })}
        </div>
      </div>

      <StorageMeter />
      <UserCard />
    </nav>
  );
}
