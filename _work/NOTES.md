# Warcry Data Comparison — Project Notes

## Goal

A GitHub Pages site that lets Warcry players browse and compare abilities and reactions across all warbands. The primary use case is spotting mechanical overlap — e.g. "which other warbands have a disengage reaction like Smart Step Backwards?" — to help with warband selection, house-ruling, and balance analysis.

## Current State

- Svelte + Vite app, deployed via GitHub Actions to GitHub Pages at `/warcry-data-comparison/`
- Data: 779 abilities/reactions in `public/abilities_reactions.json` (converted from CSV)
- Filters: Grand Alliance, Warband, Mechanic, Type (chips), full-text search
- Row expand: shows full description, "Similar To" list, runemarks
- Dark/light theme via CSS variables

## Data Source

`_work/abilities_reactions.csv` — master spreadsheet, manually maintained.  
Fields: Grand Alliance, Warband, Type, Name, Cost, Runemarks, Description, Mechanic, Similar To.

`public/abilities_reactions.json` is generated from it. When the CSV is updated, re-run the conversion:

```bash
node -e "
const fs = require('fs');
// ... (see git history for full script)
"
```

Or add a proper build script to package.json.

## Planned Work

### Data

- [ ] Add a build script (`scripts/csv-to-json.js`) so updating data is one command
- [ ] Expand CSV coverage — currently missing some newer warbands
- [ ] Normalise the `Mechanic` field (inconsistent casing/spelling across rows)
- [ ] Consider splitting `Similar To` into a proper lookup table so links are bidirectional

### Features

- [ ] **"Similar To" click-through** — clicking a name in the Similar To list filters the table to that ability, making cross-warband comparison instant
- [ ] **Compare mode** — pin 2–4 rows side by side in a panel for direct comparison
- [ ] **Cost filter** — filter by dice value (Double / Triple / Quad / Reaction)
- [ ] **Runemark filter** — filter by required runemark (Hero, Beast, Fly, etc.)
- [ ] **Mechanic grouping view** — group rows by Mechanic instead of flat list, to see all "bonus move" abilities together
- [ ] **Permalink / shareable URL** — encode active filters in the URL hash so a filtered view can be shared

### Infrastructure

- [ ] Add the CSV→JSON conversion as a `prebuild` npm script so `public/abilities_reactions.json` is always in sync
- [ ] Set up a simple data validation step (duplicate names, empty mechanics, etc.)
