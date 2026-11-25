import type { FileCategory } from "../types/document";

export interface FileCategoryDefinition {
  id: FileCategory;
  label: string;
  plural: string;
  chart: string;
  extensions: readonly string[];
}

export const FILE_CATEGORIES: FileCategoryDefinition[] = [
  { id: "document", label: "Document", plural: "Documents", chart: "var(--chart-1)", extensions: ["doc", "docx", "odt", "txt", "md", "rtf"] },
  { id: "pdf", label: "PDF", plural: "PDF", chart: "var(--destructive)", extensions: ["pdf"] },
  { id: "spreadsheet", label: "Tableur", plural: "Tableurs", chart: "var(--success)", extensions: ["xls", "xlsx", "ods", "csv"] },
  { id: "presentation", label: "Présentation", plural: "Présentations", chart: "var(--warning)", extensions: ["ppt", "pptx", "odp", "key"] },
  { id: "image", label: "Image", plural: "Images", chart: "var(--chart-4)", extensions: ["png", "jpg", "jpeg", "gif", "webp", "svg", "heic", "avif"] },
  { id: "video", label: "Vidéo", plural: "Vidéos", chart: "var(--chart-3)", extensions: ["mp4", "mov", "webm", "mkv", "avi"] },
  { id: "audio", label: "Audio", plural: "Audio", chart: "var(--chart-5)", extensions: ["mp3", "wav", "ogg", "m4a", "flac"] },
  { id: "archive", label: "Archive", plural: "Archives", chart: "var(--chart-2)", extensions: ["zip", "rar", "7z", "tar", "gz"] },
  { id: "code", label: "Code", plural: "Code", chart: "var(--chart-3)", extensions: ["json", "xml", "yml", "yaml", "html", "css", "ts", "tsx", "js", "py"] },
  { id: "other", label: "Autre", plural: "Autres", chart: "var(--muted-foreground)", extensions: [] },
];

const BY_EXTENSION = new Map(
  FILE_CATEGORIES.flatMap((category) =>
    category.extensions.map((extension) => [extension, category.id] as const),
  ),
);

export function getCategory(id: FileCategory): FileCategoryDefinition {
  return FILE_CATEGORIES.find((category) => category.id === id) ?? FILE_CATEGORIES[FILE_CATEGORIES.length - 1];
}

export function extensionOf(name: string): string {
  const dot = name.lastIndexOf(".");
  return dot > 0 ? name.slice(dot + 1).toLowerCase() : "";
}

export function categoryOf(name: string): FileCategory {
  return BY_EXTENSION.get(extensionOf(name)) ?? "other";
}
