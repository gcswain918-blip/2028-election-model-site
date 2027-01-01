# newsite: the public site, built from a release bundle

Site 45 restyles this build as Garrett Swain's newsroom forecast. Bundle reads go through `publishing/bundle.py`.

    python newsite/build.py release/<version> <out folder> [--single-file site/index.html] [--base-url URL] [--site-release "Site 43"]

Plain HTML/CSS/JS, no framework, no server; every number from the release bundle (schema 1.2.0). Pages: the Stage
(home), a page for every state and race (541), Your forecast, Why it moved, the Receipts, release notes, methodology,
embeds, Election Night (the single-file site carried over) and the single-file fallback, RSS and calendar feeds.
Specs: handoff/SITE_SPECS.md. Brief for Donald: handoff/DONALD_BRIEF.md. Fonts: Big Shoulders Display and Public Sans
(SIL Open Font License), self-hosted. `--explicit-index` writes links that name index.html (for preview hosts).
Public-safe: nothing here is private; it can be copied into the public site repo as is.
