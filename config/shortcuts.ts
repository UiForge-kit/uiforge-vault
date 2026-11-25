export interface Shortcut {
  id: string;
  label: string;
  keys: string[];
}

export const SHORTCUTS: Shortcut[] = [
  { id: "search", label: "Rechercher", keys: ["mod", "K"] },
  { id: "upload", label: "Téléverser des fichiers", keys: ["mod", "U"] },
  { id: "new-folder", label: "Nouveau dossier", keys: ["mod", "⇧", "N"] },
  { id: "sidebar", label: "Replier la barre latérale", keys: ["mod", "B"] },
  { id: "scheme", label: "Basculer clair / sombre", keys: ["mod", "⇧", "L"] },
  { id: "settings", label: "Paramètres", keys: ["mod", ","] },
  { id: "escape", label: "Désélectionner / fermer", keys: ["Échap"] },
];
