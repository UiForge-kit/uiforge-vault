# Vault

**Template de gestion électronique de documents, par UIForge**

Un front Next.js pour une GED : explorateur de fichiers, upload avec progression et trois thèmes, prêt à brancher sur votre propre API.

[![Licence : MIT](https://img.shields.io/badge/licence-MIT-blue.svg)](LICENSE)

[English version](README.md)

## Captures d'écran

| Minimal | Contrast | Terminal |
| --- | --- | --- |
| ![Vault avec le thème Minimal en mode clair : tons papier chaud, coins arrondis et accent terracotta](docs/screenshots/minimal-light.png) | ![Vault avec le thème Contrast en mode clair : gris froids, bordures franches et mise en page compacte](docs/screenshots/contrast-light.png) | ![Vault avec le thème Terminal en mode clair : police mono, angles droits et accent vert](docs/screenshots/terminal-light.png) |
| ![Vault avec le thème Minimal en mode sombre](docs/screenshots/minimal-dark.png) | ![Vault avec le thème Contrast en mode sombre](docs/screenshots/contrast-dark.png) | ![Vault avec le thème Terminal en mode sombre](docs/screenshots/terminal-dark.png) |

![Panneau d'aperçu Vault pour un PDF : type, taille, format, propriétaire, dates et tags](docs/screenshots/feature-1.png)

![Recherche Vault (Ctrl K) listant les dossiers et fichiers qui correspondent à « contrat »](docs/screenshots/feature-2.png)

## Démarrage rapide

Nécessite Node.js 20.9 ou plus récent.

```bash
git clone https://github.com/UiForge-kit/uiforge-vault.git vault && cd vault
npm install
npm run dev
```

Ouvrez http://localhost:3000. Les données sont simulées et stockées dans le `localStorage` du navigateur : aucune base de données n'est nécessaire.

Note : le texte de l'interface est en français. Les chaînes sont dans les composants qui les utilisent (et dans `config/`), donc une traduction passe par ces fichiers.

## Free et Pro

Ce dépôt est l'édition Free. Les modules Pro apparaissent dans l'interface avec un badge « Pro » et ouvrent une carte verrouillée. Leur code n'est pas inclus, seulement un point d'entrée factice dans `modules/<id>/`.

| Domaine | Free | Pro |
| --- | --- | --- |
| Explorateur (dossiers imbriqués, vues liste et grille, tri, filtres, actions groupées, glisser-déposer) | Inclus | |
| File d'upload (3 transferts parallèles, pause, reprise, annulation, nouvel essai) | Inclus | |
| Panneau d'aperçu avec détails et tags | Inclus | |
| Recherche, favoris, récents, corbeille | Inclus | |
| Trois thèmes, clair et sombre | Inclus | |
| Enregistrement de l'activité (les entrées sont stockées) | Inclus | |
| Workflow d'approbation | | Pro |
| Versions | | Pro |
| Partage | | Pro |
| Rôles et permissions | | Pro |
| Journal d'activité (sa consultation) | | Pro |
| Tableau de bord (page d'accueil) | | Pro |

En Free, `/` redirige vers l'explorateur (`/files`) et tous les membres peuvent tout faire.

Limites Free, d'après `config/limits.ts` :

| Limite | Valeur Free |
| --- | --- |
| Taille par fichier | 10 Mo |
| Fichiers par lot | 5 |
| Quota de stockage | 1 Go |

Pour pointer les cartes « Pro » vers une page d'achat, renseignez `NEXT_PUBLIC_UPGRADE_URL`. Laissée vide, la carte reste affichée sans lien.

## Fonctionnalités

- Dossiers imbriqués sans limite de profondeur, vues liste et grille, tri, filtres (type et tag), sélection multiple avec barre d'actions, glisser-déposer pour déplacer, favoris, corbeille.
- Glissez des fichiers n'importe où pour les envoyer. La file traite 3 transferts à la fois, avec pause, reprise, annulation et nouvel essai. Taille, type, nom et quota sont validés avant le début du transfert.
- Les fichiers déposés pendant la session peuvent être prévisualisés et téléchargés. Après un rechargement, on retombe sur un fichier texte de démo (voir Sécurité).
- Palette de commandes sur `Cmd/Ctrl + K`, plus des raccourcis pour l'upload, le nouveau dossier, la barre latérale, clair/sombre et les paramètres.
- Trois thèmes (Minimal, Contrast, Terminal), chacun en clair et en sombre.
- Interface responsive.
- Les règles métier sont des fonctions pures dans `lib/documents/`, couvertes par `npm test`.
- Privé par défaut : `robots.txt` interdit tout, le sitemap est vide et les pages sont en `noindex`.

## Stack technique

Les versions ci-dessous sont celles installées dans ce dépôt.

| Outil | Version |
| --- | --- |
| Next.js (App Router) | 16.3.0 |
| React | 19.2.8 |
| TypeScript | 5.9.3 |
| Tailwind CSS | 4.3.5 |
| Base UI | 1.9.0 |
| CLI shadcn (composants dans `components/ui/`) | 4.23.0 |
| Zustand | 5.1.0 |
| motion | 13.5.1 |
| Hugeicons (jeu gratuit) | 4.4.0 |

## Structure du projet

```
app/                 layout racine, robots, sitemap, pages d'erreur
  (app)/             routes : files/[[...folderId]], recents, favorites, trash,
                     settings, plus les pages des modules Pro
components/          UI par fonctionnalité (files, upload, preview, dialogs, layout, pro...)
  ui/                composants shadcn, à ne pas modifier
config/              site, modules, navigation, limites, règles d'upload, thèmes, rôles, raccourcis
modules/             un dossier par module Pro, ici un simple point d'entrée factice
lib/
  documents/         logique métier pure, sans React
  repository/        interface DocumentsRepository et implémentation localStorage
  upload/            interface UploadTransport et transport simulé
  mock/              membres et données de démo
  download.ts        téléchargement de fichier
store/               stores Zustand : documents, upload, ui, sélection, préférences, thème
hooks/  types/  public/
```

## Personnaliser

**Nom et marque.** Modifiez `config/site.ts` : `name`, `shortName`, `tagline`, `description`. `STORAGE_NAMESPACE` préfixe toutes les clés `localStorage` : changez-le pour que deux apps sur la même origine ne se marchent pas dessus. Les couleurs et les rayons viennent des tokens de thème dans `app/globals.css`.

**Thèmes.** `config/themes.ts` liste les thèmes (id, nom, pastilles, rayon, densité) et le thème par défaut. Les tokens de couleur de chaque thème, clair et sombre, sont des variables CSS dans `app/globals.css`. Pour ajouter un thème : ajoutez son id au type `ThemeId` dans `types/theme.ts`, une entrée dans `THEMES` et ses variables dans `globals.css`.

**Rôles.** Le Free n'a pas de système de rôles. `can()` dans `lib/documents/permissions.ts` renvoie toujours `true`, et les appels passent déjà le rôle du membre : une version plus stricte s'y glisse sans toucher au reste. La liste des permissions et les libellés de rôles sont dans `config/roles.ts`.

**Limites.** `config/limits.ts` contient la taille de fichier, le nombre de fichiers par lot et le quota. `config/upload.ts` ajoute la longueur maximale des noms et les extensions bloquées (`exe`, `msi`, `bat`, `sh`, `jar`...). Elles sont appliquées dans `lib/documents/names.ts` et dans les stores, pas seulement dans l'interface.

## Brancher votre backend

Trois endroits, rien d'autre à toucher.

**1. Données : `DocumentsRepository`** (`lib/repository/types.ts`)

Implémentez `load`, `upsertNodes`, `removeNodes`, `appendActivity` et `replaceAll`, puis changez l'export dans `lib/repository/index.ts` (il exporte `localRepository` aujourd'hui). Votre implémentation doit :

- être asynchrone, comme celle du localStorage ;
- renvoyer `null` dans `load()` tant que rien n'est sauvegardé (le store injecte alors la démo) ;
- traiter `upsertNodes` comme un upsert par id de nœud ;
- stocker le journal d'activité séparément de l'arborescence.

**2. Fichiers : `UploadTransport`** (`lib/upload/transport.ts`)

Implémentez `send({ file, offset, onProgress, signal })`, puis enregistrez-le une fois au démarrage avec `setUploadTransport()` depuis `store/upload-store.ts`. Votre implémentation doit :

- appeler `onProgress` avec un nombre de 0 à 1 ;
- ne se résoudre que lorsque le fichier est entièrement stocké (le document n'est créé qu'après, jamais avant) ;
- rejeter avec une `AbortError` quand `signal` est annulé, c'est ainsi que fonctionnent pause et annulation ;
- repartir de `offset` si votre protocole sait reprendre (tus, parties multipart), ou recommencer sinon.

**3. Téléchargements : `lib/download.ts`**

`downloadNode(node)` sert aujourd'hui le fichier gardé en mémoire pendant la session, ou un texte de démo. Remplacez-le par une URL signée ou un appel API qui renvoie le vrai contenu, en gardant le nom de fichier assaini (`sanitizeName`).

## Variables d'environnement

Listées dans `.env.example`.

| Variable | Défaut | Rôle |
| --- | --- | --- |
| `NEXT_PUBLIC_SITE_URL` | `http://localhost:3000` | URL canonique, sitemap, base Open Graph. |
| `NEXT_PUBLIC_ALLOW_INDEXING` | `false` | Mettre à `true` pour autoriser l'indexation (démo publique). Toute autre valeur garde robots en disallow, un sitemap vide et `noindex`. |
| `NEXT_PUBLIC_UPGRADE_URL` | vide | Cible des cartes « Pro ». Vide, le lien est masqué. |

## Scripts

| Commande | Effet |
| --- | --- |
| `npm run dev` | Serveur de développement |
| `npm run build` | Build de production |
| `npm start` | Sert le build de production |
| `npm run lint` | ESLint |
| `npm run typecheck` | `next typegen` puis `tsc --noEmit` |
| `npm test` | Test runner Node sur les tests de `lib/`, `config/` et `modules/` |

## Déploiement

Vault est une app Next.js standard. Sur Vercel (ou tout hébergeur qui exécute Next.js), importez le dépôt, définissez `NEXT_PUBLIC_SITE_URL` avec votre URL publique et déployez. N'ajoutez `NEXT_PUBLIC_ALLOW_INDEXING=true` que pour une démo publique. Les en-têtes de sécurité sont dans `next.config.ts`.

## Sécurité

- Le `localStorage` ne garde pas le contenu des fichiers, seulement les métadonnées. Un fichier déposé pendant la session reste visible et téléchargeable jusqu'au rechargement de la page.
- La validation d'upload (taille, type, nom, quota) tourne dans le navigateur. Votre serveur doit refaire chaque contrôle.
- Les droits sont vérifiés dans l'interface et dans les actions du store. C'est un garde-fou, pas un contrôle d'accès : refaites rôle, propriété et quota dans votre API.
- Les noms de fichiers sont assainis et les extensions exécutables refusées côté client.
- La Content-Security-Policy de `next.config.ts` est partielle : pas de `script-src`, car le script de thème qui évite le flash est inline. Passez à une politique à nonce avant la production.

## FAQ

**Y a-t-il un backend ou une base de données ?**
Non. Les données vivent dans le `localStorage`, derrière `DocumentsRepository`. Branchez votre API comme décrit plus haut.

**Puis-je l'utiliser commercialement ?**
Oui, le code est sous licence MIT. Les contenus tiers gardent leur propre licence, voir `NOTICE`.

**Pourquoi voit-on des pages Pro si elles sont verrouillées ?**
Elles montrent ce qu'apporte l'édition complète. Leur code n'est pas dans ce dépôt. Laissez `NEXT_PUBLIC_UPGRADE_URL` vide pour les afficher sans lien d'achat.

**Comment dépasser la limite de 10 Mo ?**
Modifiez `config/limits.ts`. Votre backend et tout proxy placé devant doivent avoir la même limite.

**Pourquoi l'interface est-elle en français ?**
C'est comme ça que le template a été construit. Les chaînes sont dans les composants et les fichiers de `config/`.

**Pourquoi un fichier téléchargé contient-il du texte de démo après un rechargement ?**
Les binaires ne sont pas stockés dans le `localStorage`. Avec un vrai backend, `lib/download.ts` renvoie le vrai contenu.

## Licence

MIT, voir [LICENSE](LICENSE). Les composants, icônes et polices tiers sont listés dans [NOTICE](NOTICE).

## Support

Ouvrez une issue dans ce dépôt.
