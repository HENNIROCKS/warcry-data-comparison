# Changelog

## 2026-04-13 — Initial build

### Added
- Svelte 4 + Vite app scaffolded with `base: '/warcry-data-comparison/'`
- `public/abilities_reactions.json` — 779 rows converted from `_work/abilities_reactions.csv`
- `src/lib/parseCSV.js` — RFC-4180-compatible CSV parser (kept for reference)
- `src/lib/FilterBar.svelte` — sidebar filters: Grand Alliance, Warband, Mechanic, Type chips, text search
- `src/lib/DataTable.svelte` — sortable table with expandable rows (description, Similar To, runemarks)
- `.github/workflows/deploy.yml` — GitHub Actions deploy to GitHub Pages (Node 22, `NODE_ENV: production`)
- `.gitignore`

### Styles (aligned with warcry-card-creator-2026)
- Germania One + Alegreya fonts self-hosted in `public/fonts/`
- Earthy dark/light palette via CSS custom properties (`--bg`, `--surface`, `--border`, `--accent`, etc.)
- Flash-free theme init via inline script in `index.html` (reads `localStorage` → system pref)
- Theme toggle button (☀/☾) in header, persisted to `localStorage`

### Infrastructure
- `vite.config.js` — base path set to `/warcry-data-comparison/`
- GitHub Actions workflow matches the pattern from warcry-card-creator-2026

### Docs
- `_work/NOTES.md` — project goal, current state, data update instructions, backlog
