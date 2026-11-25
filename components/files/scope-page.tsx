"use client";

import { useMemo } from "react";
import type { IconSvgElement } from "@hugeicons/react";
import { FilesView } from "@/components/files/files-view";
import type { Scope } from "@/lib/documents/query";

export function ScopePage({
  type,
  title,
  description,
  empty,
}: {
  type: "recents" | "favorites" | "trash";
  title: string;
  description: string;
  empty: { icon: IconSvgElement; title: string; description: string };
}) {
  const scope = useMemo(() => ({ type }) as Scope, [type]);
  return <FilesView scope={scope} title={title} description={description} empty={empty} />;
}
