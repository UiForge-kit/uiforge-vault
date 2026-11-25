"use client";

import { ArrowUpDownIcon, GridViewIcon, ListViewIcon, Search01Icon, Tick02Icon } from "@hugeicons/core-free-icons";
import { Icon } from "@/components/icon";
import { StatusFilter } from "@/components/pro/module-slots";
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { getCategory } from "@/config/file-types";
import type { FileQuery, SortKey } from "@/lib/documents/query";
import { cn } from "@/lib/utils";
import { usePreferencesStore } from "@/store/preferences-store";
import type { FileCategory } from "@/types/document";

const SORTS: Array<{ key: SortKey; label: string }> = [
  { key: "name", label: "Nom" },
  { key: "updatedAt", label: "Dernière modification" },
  { key: "size", label: "Taille" },
  { key: "type", label: "Type" },
];

interface FilesToolbarProps {
  query: FileQuery;
  onChange: (patch: Partial<FileQuery>) => void;
  categories: FileCategory[];
  tags: string[];
  showStatus: boolean;
}

export function FilesToolbar({ query, onChange, categories, tags, showStatus }: FilesToolbarProps) {
  const viewMode = usePreferencesStore((state) => state.viewMode);
  const setPreference = usePreferencesStore((state) => state.set);

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap items-center gap-2">
        <div className="relative min-w-48 flex-1 md:max-w-xs">
          <Icon icon={Search01Icon} size={15} className="text-muted-foreground pointer-events-none absolute top-1/2 left-2.5 -translate-y-1/2" />
          <Input
            value={query.text}
            onChange={(event) => onChange({ text: event.target.value })}
            placeholder="Filtrer cette vue…"
            aria-label="Filtrer cette vue"
            className="h-9 pl-8"
          />
        </div>

        {showStatus && <StatusFilter query={query} onChange={onChange} />}

        {tags.length > 0 && (
          <DropdownMenu>
            <DropdownMenuTrigger render={<Button variant="outline" className="h-9" />}>
              {query.tag ? `#${query.tag}` : "Tags"}
            </DropdownMenuTrigger>
            <DropdownMenuContent align="start" className="w-44">
              <DropdownMenuItem onClick={() => onChange({ tag: null })}>Tous les tags</DropdownMenuItem>
              {tags.map((tag) => (
                <DropdownMenuItem key={tag} onClick={() => onChange({ tag })}>
                  <span className="flex-1">#{tag}</span>
                  {query.tag === tag && <Icon icon={Tick02Icon} size={14} className="text-brand" />}
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>
        )}

        <div className="ml-auto flex items-center gap-2">
          <DropdownMenu>
            <DropdownMenuTrigger render={<Button variant="outline" className="h-9" />}>
              <Icon icon={ArrowUpDownIcon} size={15} />
              <span className="hidden sm:inline">{SORTS.find((s) => s.key === query.sortKey)?.label}</span>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-52">
              {SORTS.map((sort) => (
                <DropdownMenuItem key={sort.key} onClick={() => onChange({ sortKey: sort.key })}>
                  <span className="flex-1">{sort.label}</span>
                  {query.sortKey === sort.key && <Icon icon={Tick02Icon} size={14} className="text-brand" />}
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>

          <SegmentedControl
            value={viewMode}
            onChange={(value) => setPreference("viewMode", value)}
            options={[
              { value: "list", label: "Liste", icon: ListViewIcon },
              { value: "grid", label: "Grille", icon: GridViewIcon },
            ]}
          />
        </div>
      </div>

      {categories.length > 1 && (
        <div className="scrollbar-slim -mx-1 flex gap-1.5 overflow-x-auto px-1 pb-1" role="group" aria-label="Filtrer par type">
          {(["all", ...categories] as const).map((category) => (
            <button
              key={category}
              type="button"
              aria-pressed={query.category === category}
              onClick={() => onChange({ category })}
              className={cn(
                "h-8 shrink-0 rounded-full border px-3.5 text-[0.8125rem] font-medium transition-colors",
                query.category === category
                  ? "border-foreground bg-foreground text-background"
                  : "border-border bg-surface text-muted-foreground hover:text-foreground",
              )}
            >
              {category === "all" ? "Tous" : getCategory(category).plural}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
