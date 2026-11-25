import type { Metadata } from "next";
import { FolderView } from "@/components/files/folder-view";

export const metadata: Metadata = { title: "Tous les fichiers", description: "Explorez, triez et organisez vos documents par dossier." };

export default function FilesPage() {
  return <FolderView />;
}
