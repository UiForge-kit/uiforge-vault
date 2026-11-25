# Vault

**Document management template, by UIForge**

[Version française](README.fr.md)

A Next.js front end for a document management system: file explorer, uploads with progress and three themes, ready to plug into your own API.

[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)

## Screenshots

| Minimal | Contrast | Terminal |
| --- | --- | --- |
| ![Vault with the Minimal theme in light mode: warm paper tones, rounded corners and a terracotta accent](docs/screenshots/minimal-light.png) | ![Vault with the Contrast theme in light mode: cool greys, sharp borders and a compact layout](docs/screenshots/contrast-light.png) | ![Vault with the Terminal theme in light mode: monospace type, square corners and a green accent](docs/screenshots/terminal-light.png) |
| ![Vault with the Minimal theme in dark mode](docs/screenshots/minimal-dark.png) | ![Vault with the Contrast theme in dark mode](docs/screenshots/contrast-dark.png) | ![Vault with the Terminal theme in dark mode](docs/screenshots/terminal-dark.png) |

![Vault preview panel for a PDF: type, size, format, owner, dates and tags](docs/screenshots/feature-1.png)

![Vault command search (Ctrl K) listing the folders and files that match "contrat"](docs/screenshots/feature-2.png)

## Quick start

Requires Node.js 20.9 or later.

```bash
git clone https://github.com/UiForge-kit/uiforge-vault.git vault && cd vault
npm install
npm run dev
```

Open http://localhost:3000. Data is mocked and kept in your browser's `localStorage`, so nothing needs a database to run.

Note: the interface text is in French. Strings live next to the components that use them (and in `config/`), so translating means editing those files.

## Free vs Pro

This repository is the Free edition. Pro modules show up in the interface with a "Pro" badge and open a locked card. Their code is not included, only a placeholder entry point in `modules/<id>/`.

| Area | Free | Pro |
| --- | --- | --- |
| File explorer (nested folders, list and grid, sort, filters, bulk actions, drag and drop) | Included | |
| Upload queue (3 parallel transfers, pause, resume, cancel, retry) | Included | |
| Preview panel with details and tags | Included | |
| Search, favorites, recents, trash | Included | |
| Three themes, light and dark | Included | |
| Activity recording (entries are stored) | Included | |
| Approval workflow | | Pro |
| Versions | | Pro |
| Sharing | | Pro |
| Roles and permissions | | Pro |
| Activity log (viewing it) | | Pro |
| Dashboard (home page) | | Pro |

In Free, `/` redirects to the explorer (`/files`), and every member can do everything.

Free limits, from `config/limits.ts`:

| Limit | Free value |
| --- | --- |
| Size per file | 10 MB |
| Files per batch | 5 |
| Storage quota | 1 GB |

To point the "Pro" cards at a purchase page, set `NEXT_PUBLIC_UPGRADE_URL`. Leave it empty and the card stays, without a link.

## Features

- Folders nested to any depth, list and grid views, sorting, filters (type and tag), multi-select with an action bar, drag and drop to move, favorites, trash.
- Drag files anywhere to upload. The queue runs 3 transfers at once and supports pause, resume, cancel and retry. Size, type, name and quota are validated before a transfer starts.
- Files dropped during the session can be previewed and downloaded. After a reload they fall back to a demo text file (see Security notes).
- Command palette on `Cmd/Ctrl + K`, plus shortcuts for upload, new folder, sidebar, light/dark and settings.
- Three themes (Minimal, Contrast, Terminal), each with a light and a dark mode.
- Responsive layout.
- Business rules are pure functions in `lib/documents/`, covered by `npm test`.
- Private by default: `robots.txt` disallows everything, the sitemap is empty and pages are `noindex`.

## Tech stack

Versions below are the ones installed in this repository.

| Tool | Version |
| --- | --- |
| Next.js (App Router) | 16.3.0 |
| React | 19.2.8 |
| TypeScript | 5.9.3 |
| Tailwind CSS | 4.3.5 |
| Base UI | 1.9.0 |
| shadcn CLI (components in `components/ui/`) | 4.23.0 |
| Zustand | 5.1.0 |
| motion | 13.5.1 |
| Hugeicons (free set) | 4.4.0 |

## Project structure

```
app/                 root layout, robots, sitemap, error pages
  (app)/             routes: files/[[...folderId]], recents, favorites, trash,
                     settings, plus pages for the Pro modules
components/          UI by feature (files, upload, preview, dialogs, layout, pro...)
  ui/                shadcn components, do not edit
config/              site, modules, navigation, limits, upload rules, themes, roles, shortcuts
modules/             one folder per Pro module, here only a placeholder entry point
lib/
  documents/         pure business logic, no React
  repository/        DocumentsRepository interface and localStorage implementation
  upload/            UploadTransport interface and simulated transport
  mock/              demo members and seed data
  download.ts        file download
store/               Zustand stores: documents, upload, ui, selection, preferences, theme
hooks/  types/  public/
```

## Customize

**Name and brand.** Edit `config/site.ts`: `name`, `shortName`, `tagline`, `description`. `STORAGE_NAMESPACE` prefixes every `localStorage` key, change it so two apps on the same origin do not collide. Colors and radius come from the theme tokens in `app/globals.css`.

**Themes.** `config/themes.ts` lists the themes (id, name, swatch, radius, density) and the default one. The color tokens for each theme, light and dark, are CSS variables in `app/globals.css`. To add a theme, add its id to the `ThemeId` type in `types/theme.ts`, an entry in `THEMES`, and its variables in `globals.css`.

**Roles.** Free has no role system. `can()` in `lib/documents/permissions.ts` always returns `true`, and call sites already pass the member's role, so a stricter version drops in without touching them. The permission list and role labels are in `config/roles.ts`.

**Limits.** `config/limits.ts` holds file size, files per batch and quota. `config/upload.ts` adds the maximum name length and the blocked extensions (`exe`, `msi`, `bat`, `sh`, `jar`...). They are enforced in `lib/documents/names.ts` and in the stores, not just in the UI.

## Connect your backend

Three places, nothing else to change.

**1. Data: `DocumentsRepository`** (`lib/repository/types.ts`)

Implement `load`, `upsertNodes`, `removeNodes`, `appendActivity` and `replaceAll`, then change the export in `lib/repository/index.ts` (it exports `localRepository` today). The implementation must:

- be async, like the localStorage one;
- return `null` from `load()` when nothing is saved yet (the store then seeds the demo);
- treat `upsertNodes` as an upsert by node id;
- store the activity log separately from the tree.

**2. Files: `UploadTransport`** (`lib/upload/transport.ts`)

Implement `send({ file, offset, onProgress, signal })`, then register it once at startup with `setUploadTransport()` from `store/upload-store.ts`. The implementation must:

- call `onProgress` with a number from 0 to 1;
- resolve only when the file is fully stored (the document is created after that, never before);
- reject with an `AbortError` when `signal` aborts, which is how pause and cancel work;
- start from `offset` if your protocol can resume (tus, multipart parts), or restart if it cannot.

**3. Downloads: `lib/download.ts`**

`downloadNode(node)` currently serves the in-memory file from this session, or a demo text file. Replace it with a signed URL or an API call that returns the real content, and keep the sanitized file name (`sanitizeName`).

## Environment variables

Listed in `.env.example`.

| Variable | Default | Purpose |
| --- | --- | --- |
| `NEXT_PUBLIC_SITE_URL` | `http://localhost:3000` | Canonical URL, sitemap, Open Graph base. |
| `NEXT_PUBLIC_ALLOW_INDEXING` | `false` | Set to `true` to let search engines index the app (public demo). Anything else keeps robots disallow, an empty sitemap and `noindex`. |
| `NEXT_PUBLIC_UPGRADE_URL` | empty | Target of the "Pro" cards. Empty hides the link. |

## Scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | Development server |
| `npm run build` | Production build |
| `npm start` | Serve the production build |
| `npm run lint` | ESLint |
| `npm run typecheck` | `next typegen` then `tsc --noEmit` |
| `npm test` | Node test runner on `lib/`, `config/` and `modules/` test files |

## Deploy

Vault is a standard Next.js app. On Vercel (or any host that runs Next.js), import the repository, set `NEXT_PUBLIC_SITE_URL` to your public URL and deploy. Add `NEXT_PUBLIC_ALLOW_INDEXING=true` only for a public demo. Security headers are set in `next.config.ts`.

## Security notes

- `localStorage` does not keep file contents. Only metadata is saved. A file dropped during the session can be previewed and downloaded until the page reloads.
- Upload validation (size, type, name, quota) runs in the browser. Your server must redo every check.
- Permissions are checked in the UI and in store actions. That is a safeguard, not access control: enforce role, ownership and quota again in your API.
- File names are sanitized and executable extensions are refused client-side.
- The Content-Security-Policy in `next.config.ts` is partial: it has no `script-src` because the theme script that avoids a flash is inline. Move to a nonce-based policy before production.

## FAQ

**Is there a backend or database?**
No. Data lives in `localStorage` behind `DocumentsRepository`. Plug your API as described above.

**Can I use it commercially?**
Yes, the code is MIT. Third-party material keeps its own license, see `NOTICE`.

**Why are Pro pages visible if they are locked?**
They show what the full edition adds. Their code is not in this repository. Leave `NEXT_PUBLIC_UPGRADE_URL` empty to show them without a purchase link.

**How do I raise the 10 MB limit?**
Edit `config/limits.ts`. Your backend and any proxy in front of it need the same limit.

**Why is the UI in French?**
That is how the template was built. Strings are in the components and in `config/` files.

**Why does a downloaded file contain demo text after a reload?**
Binaries are not stored in `localStorage`. With a real backend, `lib/download.ts` returns the real content.

## License

MIT, see [LICENSE](LICENSE). Third-party components, icons and fonts are listed in [NOTICE](NOTICE).

## Support

Open an issue in this repository.
