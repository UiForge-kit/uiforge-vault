import type { MetadataRoute } from "next";
import { navItems, SETTINGS_NAV } from "@/config/navigation";
import { ALLOW_INDEXING, SITE_URL } from "@/config/site";

export default function sitemap(): MetadataRoute.Sitemap {
  if (!ALLOW_INDEXING) return [];
  const pages = [...navItems("main"), ...navItems("workflow")].filter((item) => !item.locked);
  return [...pages, SETTINGS_NAV].map((item) => ({
    url: `${SITE_URL}${item.href === "/" ? "" : item.href}`,
    changeFrequency: "daily",
  }));
}
