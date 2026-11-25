// Demo dataset. Dates are relative to today so recents and the dashboard look
// believable whenever the template is opened.
import { daysAgo } from "@/lib/date";
import type {
  ActivityEntry,
  DocumentNode,
  DocumentsSnapshot,
  FileNode,
  FolderNode,
} from "@/types/document";

const MB = 1024 * 1024;

const MIME: Record<string, string> = {
  pdf: "application/pdf",
  docx: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  xlsx: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  pptx: "application/vnd.openxmlformats-officedocument.presentationml.presentation",
  png: "image/png",
  jpg: "image/jpeg",
  mp4: "video/mp4",
  mp3: "audio/mpeg",
  zip: "application/zip",
  csv: "text/csv",
  json: "application/json",
};

const base = { starred: false, trashedAt: null, shares: [], link: { enabled: false, role: "viewer" as const }, tags: [] };

function folder(id: string, name: string, parentId: string | null, age: number, extra: Partial<FolderNode> = {}): FolderNode {
  return { ...base, id, name, parentId, kind: "folder", ownerId: "m_awa", createdAt: daysAgo(age + 40), updatedAt: daysAgo(age), ...extra };
}

interface FileInput {
  id: string;
  name: string;
  parentId: string | null;
  /** In MB. */
  size: number;
  age: number;
  owner?: string;
  tags?: string[];
  starred?: boolean;
  description?: string;
  trashed?: number;
}

function file(input: FileInput): FileNode {
  const owner = input.owner ?? "m_noah";
  const extension = input.name.split(".").pop() ?? "";
  const size = Math.round(input.size * MB);
  return {
    ...base,
    id: input.id,
    name: input.name,
    parentId: input.parentId,
    kind: "file",
    ownerId: owner,
    createdAt: daysAgo(input.age),
    updatedAt: daysAgo(input.age),
    starred: input.starred ?? false,
    trashedAt: input.trashed !== undefined ? daysAgo(input.trashed) : null,
    tags: input.tags ?? [],
    mime: MIME[extension] ?? "application/octet-stream",
    size,
    status: "draft",
    description: input.description,
    versions: [{ id: `${input.id}_v1`, number: 1, size, createdAt: daysAgo(input.age), authorId: owner, note: "Version initiale" }],
  };
}

const NODES: DocumentNode[] = [
  folder("d_contrats", "Contrats", null, 1, { starred: true, tags: ["juridique"] }),
  folder("d_finance", "Finance", null, 0),
  folder("d_rh", "Ressources humaines", null, 4, { ownerId: "m_marc" }),
  folder("d_marketing", "Marketing", null, 2, { ownerId: "m_samuel" }),
  folder("d_projets", "Projets", null, 0),
  folder("d_aurora", "Projet Aurora", "d_projets", 0, { ownerId: "m_noah" }),
  folder("d_baobab", "Projet Baobab", "d_projets", 3, { ownerId: "m_samuel" }),
  folder("d_factures", "Factures 2026", "d_finance", 1),
  folder("d_brand", "Identité de marque", "d_marketing", 5, { ownerId: "m_samuel" }),

  file({ id: "f1", name: "Contrat-cadre-Kivu-Logistics.pdf", parentId: "d_contrats", size: 2.4, age: 1, tags: ["contrat", "urgent"], starred: true, description: "Contrat-cadre de prestations logistiques, révision des clauses de pénalité." }),
  file({ id: "f2", name: "NDA-Partenaire-Atlas.docx", parentId: "d_contrats", size: 0.4, age: 3, tags: ["contrat", "confidentiel"], owner: "m_awa" }),
  file({ id: "f3", name: "Avenant-bail-siege.pdf", parentId: "d_contrats", size: 1.1, age: 9, tags: ["contrat"] }),
  file({ id: "f4", name: "Conditions-generales-v4.docx", parentId: "d_contrats", size: 0.7, age: 14, tags: ["juridique"] }),

  file({ id: "f5", name: "Budget-previsionnel-2027.xlsx", parentId: "d_finance", size: 3.8, age: 0, tags: ["budget"], owner: "m_awa", starred: true }),
  file({ id: "f6", name: "Bilan-T3-2026.pdf", parentId: "d_finance", size: 6.2, age: 6, tags: ["comptabilité"], owner: "m_awa" }),
  file({ id: "f7", name: "Export-grand-livre.csv", parentId: "d_finance", size: 14.6, age: 11, owner: "m_marc", tags: ["comptabilité"] }),
  file({ id: "f8", name: "Facture-0412-Orange.pdf", parentId: "d_factures", size: 0.2, age: 1, tags: ["facture"] }),
  file({ id: "f9", name: "Facture-0413-Mtn.pdf", parentId: "d_factures", size: 0.2, age: 2, tags: ["facture"] }),
  file({ id: "f10", name: "Facture-0414-Airtel.pdf", parentId: "d_factures", size: 0.3, age: 2, tags: ["facture"] }),
  file({ id: "f11", name: "Facture-0415-Canal.pdf", parentId: "d_factures", size: 0.2, age: 4, tags: ["facture"] }),

  file({ id: "f12", name: "Politique-teletravail.pdf", parentId: "d_rh", size: 0.9, age: 7, owner: "m_marc", tags: ["politique"] }),
  file({ id: "f13", name: "Grille-salariale-2026.xlsx", parentId: "d_rh", size: 0.6, age: 20, owner: "m_marc", tags: ["confidentiel"] }),
  file({ id: "f14", name: "Livret-accueil.pptx", parentId: "d_rh", size: 11.3, age: 30, owner: "m_marc" }),

  file({ id: "f15", name: "Plan-editorial-Q4.xlsx", parentId: "d_marketing", size: 0.5, age: 2, owner: "m_samuel", tags: ["campagne"] }),
  file({ id: "f16", name: "Teaser-lancement.mp4", parentId: "d_marketing", size: 86.4, age: 5, owner: "m_samuel", tags: ["campagne", "vidéo"] }),
  file({ id: "f17", name: "Podcast-episode-12.mp3", parentId: "d_marketing", size: 28.7, age: 12, owner: "m_samuel" }),
  file({ id: "f18", name: "Logo-principal.png", parentId: "d_brand", size: 1.8, age: 5, owner: "m_samuel", tags: ["marque"] }),
  file({ id: "f19", name: "Charte-graphique.pdf", parentId: "d_brand", size: 9.5, age: 8, owner: "m_samuel", tags: ["marque"], starred: true }),
  file({ id: "f20", name: "Banniere-newsletter.jpg", parentId: "d_brand", size: 2.2, age: 10, owner: "m_samuel" }),
  file({ id: "f21", name: "Kit-presse.zip", parentId: "d_brand", size: 44.1, age: 16, owner: "m_samuel" }),

  file({ id: "f22", name: "Cahier-des-charges-Aurora.docx", parentId: "d_aurora", size: 1.3, age: 0, tags: ["spécification"] }),
  file({ id: "f23", name: "Maquettes-v3.pptx", parentId: "d_aurora", size: 38.9, age: 1, tags: ["design"] }),
  file({ id: "f24", name: "Releve-de-decisions-comite.docx", parentId: "d_aurora", size: 0.3, age: 4 }),
  file({ id: "f25", name: "Export-analytics.json", parentId: "d_aurora", size: 4.7, age: 9, owner: "m_awa" }),
  file({ id: "f26", name: "Architecture-baobab.pdf", parentId: "d_baobab", size: 3.4, age: 3, owner: "m_samuel", tags: ["technique"] }),
  file({ id: "f27", name: "Plan-de-tests.xlsx", parentId: "d_baobab", size: 0.8, age: 6, owner: "m_samuel" }),

  file({ id: "f28", name: "Organigramme-2026.pdf", parentId: null, size: 0.7, age: 2, owner: "m_awa", starred: true }),
  file({ id: "f29", name: "Compte-rendu-direction.docx", parentId: null, size: 0.2, age: 0, owner: "m_awa" }),
  file({ id: "f30", name: "Ancien-budget-2024.xlsx", parentId: "d_finance", size: 2.9, age: 40, owner: "m_awa", trashed: 3 }),
  file({ id: "f31", name: "Brouillon-annonce.docx", parentId: "d_marketing", size: 0.1, age: 18, owner: "m_samuel", trashed: 1 }),
];

const ACTIVITY: Array<Omit<ActivityEntry, "id">> = [
  { at: daysAgo(0, 9, 12), actorId: "m_awa", action: "upload", nodeId: "f5", nodeName: "Budget-previsionnel-2027.xlsx" },
  { at: daysAgo(0, 8, 5), actorId: "m_awa", action: "create", nodeId: "f29", nodeName: "Compte-rendu-direction.docx" },
  { at: daysAgo(1, 10, 15), actorId: "m_samuel", action: "trash", nodeId: "f31", nodeName: "Brouillon-annonce.docx" },
  { at: daysAgo(2, 15, 48), actorId: "m_samuel", action: "upload", nodeId: "f15", nodeName: "Plan-editorial-Q4.xlsx" },
  { at: daysAgo(2, 9, 20), actorId: "m_marc", action: "rename", nodeId: "f12", nodeName: "Politique-teletravail.pdf", detail: "Ancien nom : Politique-télétravail-v2.pdf" },
  { at: daysAgo(3, 14, 0), actorId: "m_awa", action: "trash", nodeId: "f30", nodeName: "Ancien-budget-2024.xlsx" },
  { at: daysAgo(3, 10, 30), actorId: "m_noah", action: "move", nodeId: "f24", nodeName: "Releve-de-decisions-comite.docx", detail: "Vers Projet Aurora" },
];

/** A module adds its own demo data (statuses, shares...) on top of the base set. */
export type SeedEnricher = (snapshot: DocumentsSnapshot) => DocumentsSnapshot;

/** Adds log entries to a snapshot, keeping the log newest first. */
export function withActivity(snapshot: DocumentsSnapshot, added: ReadonlyArray<Omit<ActivityEntry, "id">>): DocumentsSnapshot {
  const entries = added.map((entry, index) => ({ ...entry, id: `act_seed_extra_${snapshot.activity.length + index}` }));
  const activity = [...snapshot.activity, ...entries].sort((a, b) => Date.parse(b.at) - Date.parse(a.at));
  return { ...snapshot, activity };
}

export function createSeed(enrichers: readonly SeedEnricher[] = []): DocumentsSnapshot {
  const base: DocumentsSnapshot = {
    nodes: NODES,
    activity: ACTIVITY.map((entry, index) => ({ ...entry, id: `act_seed_${index}` })),
  };
  return enrichers.reduce((snapshot, enrich) => enrich(snapshot), base);
}
