# Changelog

All notable changes to this project are documented here.
The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/).

## 1.0.0 - 2026-11-25

### Added
- File explorer: nested folders, list and grid views, sorting, filters by type and tag, multi-select with action bar, drag and drop to move, favorites, recents, trash.
- Upload queue with 3 parallel transfers, pause, resume, cancel and retry; validation of size, type, name and quota.
- Preview panel with details and tags.
- Search palette and keyboard shortcuts.
- Three themes (Minimal, Contrast, Terminal), each in light and dark.
- Activity recording for every action.
- Module registry (`config/modules.ts`) with locked placeholders for the Pro modules: workflow, versions, sharing, roles, activity log, dashboard.
- Free edition limits in `config/limits.ts`: 10 MB per file, 5 files per batch, 1 GB quota.
- Backend integration points: `DocumentsRepository`, `UploadTransport` (`setUploadTransport()`), `lib/download.ts`.
- `NEXT_PUBLIC_UPGRADE_URL` for the Pro purchase link, `NEXT_PUBLIC_SITE_URL` and `NEXT_PUBLIC_ALLOW_INDEXING`.
- Indexing disabled by default (robots, empty sitemap, `noindex`) and security headers in `next.config.ts`.
- Unit tests for business logic and the module registry (`npm test`).
