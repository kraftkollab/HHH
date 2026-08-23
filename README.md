# The HHH Record

The HHH Record is an independent research project documenting Anthropic chronologically through sourced public evidence.

## Current site structure

- `data/timeline.json` contains the published timeline entries and source links.
- `timeline.js` loads, sorts, groups, and renders the timeline.
- `index.html`, `about.html`, and `sources.html` contain the site pages.
- `styles.css` contains the shared presentation rules.
- `netlify.toml` records the production hosting configuration.

The production site is [hhhrecord.org](https://hhhrecord.org).

## Editing the timeline

Timeline changes should be proposed on a separate branch and reviewed before merging into `main`. Netlify should publish only the approved `main` branch.

For each timeline edit:

1. Edit `data/timeline.json`.
2. Update its top-level `lastUpdated` date when the published record changes.
3. Preview and verify the change.
4. Merge the approved change into `main` for publication.

The tag `archive-march-2026-site` preserves the original site version that predated the current structured timeline.
