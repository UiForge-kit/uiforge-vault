export const SITE = {
  name: "Vault",
  shortName: "Vault",
  tagline: "Template open source de gestion électronique de documents",
  description:
    "Base Next.js prête à brancher sur votre API : explorateur de fichiers, upload avec progression, trois thèmes. Workflow, versions, partage, rôles, audit et tableau de bord sont disponibles en Pro.",
  repository: "https://github.com/UiForge-kit/uiforge-vault",
  upgrade: { url: process.env.NEXT_PUBLIC_UPGRADE_URL ?? "" },
} as const;

export const STORAGE_NAMESPACE = "ged-template";

export const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

// A DMS is private: off unless explicitly enabled. Drives robots, sitemap and meta robots.
export const ALLOW_INDEXING = process.env.NEXT_PUBLIC_ALLOW_INDEXING === "true";
