# Contributing

Contributions are welcome — whether that's fixing a data error, adding missing entries, or improving the UI.

## Data corrections and additions

The dataset is in `public/abilities_reactions.json`. Each entry follows the schema described in the README.

Before submitting data changes:
- Double-check the rules text against the official warband tome or errata
- Use semicolons to separate multiple entries in the `Similar To` field: `Rush [Universal]; Sprint [Warband]`
- Use consistent mechanic labels — check existing entries for the closest match before coining a new one

## Code changes

1. Fork the repo and create a branch from `main`
2. Run `npm install` and `npm run dev` to verify your changes locally
3. Keep pull requests focused — one concern per PR
4. No new dependencies without discussion first

## Reporting issues

Use the issue templates to report bugs, suggest features, or flag data errors.

## Code of Conduct

This project follows the [Contributor Covenant](CODE_OF_CONDUCT.md).
