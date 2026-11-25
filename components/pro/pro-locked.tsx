import { LockIcon } from "@hugeicons/core-free-icons";
import { Icon } from "@/components/icon";
import { SITE } from "@/config/site";
import type { ModuleId } from "@/config/module-ids";

// Single place to edit the copy shown on locked modules.
export const PRO_COPY = {
  badge: "Pro",
  title: "Disponible en Pro",
  cta: "Passer en Pro",
} as const;

export const PRO_FEATURES: Record<ModuleId, { name: string; description: string }> = {
  workflow: {
    name: "Workflow d'approbation",
    description: "Cycle brouillon, en revue, approuvé ou rejeté, avec notes de validation, filtres par statut et file d'approbations.",
  },
  versions: {
    name: "Versions",
    description: "Historique des versions d'un fichier, dépôt d'une nouvelle version et restauration d'une version précédente.",
  },
  sharing: {
    name: "Partage",
    description: "Partage avec des membres (lecteur ou éditeur), lien activable et page des éléments partagés.",
  },
  roles: {
    name: "Rôles et permissions",
    description: "Administrateur, validateur, éditeur et lecteur, avec une matrice de droits et l'incarnation d'un membre pour les tester.",
  },
  activity: {
    name: "Journal d'activité",
    description: "Audit filtrable de toutes les actions, onglet d'activité par document et activité récente du tableau de bord.",
  },
  dashboard: {
    name: "Tableau de bord",
    description: "Page d'accueil avec statistiques, fichiers récents, validations en attente, répartition du stockage et quota.",
  },
};

export function ProBadge({ className }: { className?: string }) {
  return (
    <span className={`bg-brand-subtle text-brand rounded-full px-1.5 text-[0.625rem] font-medium ${className ?? ""}`}>
      {PRO_COPY.badge}
    </span>
  );
}

export function ProLocked({ feature }: { feature: ModuleId }) {
  const { name, description } = PRO_FEATURES[feature];
  return (
    <section className="surface-card mx-auto grid max-w-lg justify-items-center gap-3 p-8 text-center">
      <span className="bg-muted text-muted-foreground grid size-11 place-items-center rounded-xl">
        <Icon icon={LockIcon} size={20} />
      </span>
      <ProBadge />
      <h1 className="font-display text-lg font-semibold">{name}</h1>
      <p className="text-muted-foreground text-sm leading-relaxed">{description}</p>
      <p className="text-sm font-medium">{PRO_COPY.title}</p>
      {SITE.upgrade.url && (
        <a
          href={SITE.upgrade.url}
          target="_blank"
          rel="noopener noreferrer"
          className="bg-brand text-brand-foreground hover:bg-brand/90 inline-flex h-9 items-center rounded-lg px-4 text-sm font-medium transition-colors"
        >
          {PRO_COPY.cta}
        </a>
      )}
    </section>
  );
}
