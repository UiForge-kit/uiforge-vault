"use client";

import { useParams } from "next/navigation";

export function useCurrentFolderId(): string | null {
  const params = useParams<{ folderId?: string[] }>();
  const segments = params.folderId;
  return segments?.length ? decodeURIComponent(segments[segments.length - 1]) : null;
}
