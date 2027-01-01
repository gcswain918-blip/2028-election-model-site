# Expected release bundle format

The site reads **one folder per model version**, `release/<version>/` in this
repo or `releases/<version>/` on the public site. All readers go through
`publishing/bundle.py`. If Charlie's model-fix PR changes the layout, update
that adapter and this note; do not scatter new parsers through the site.

## Current contract (schema 1.3.0, v0.19.4)

`manifest.json` is required:

- `schema_version` — `major.minor.patch`. This adapter accepts major `1` only.
- `model_version`, `asof`, `files[]` with `path`, `bytes`, `sha256`.

JSON files use `{ "rows": [ ... ] }` unless noted.

| File | Used for |
|---|---|
| `topline.json` | Headline chances and expected seats |
| `states.json` | Presidential map, 56 units |
| `races.json` | Senate, governor, House pages |
| `candidates.json` | Race-page candidate lists |
| `history.json` | Time slider and "why it moved" |
| `attribution.json` | Step-by-step change vs previous version |
| `changelog.json` | Release notes |
| `polls.csv` | Poll tables |
| `market_links.json` | **URLs only** (`race_id`, `venue`, `url`) |
| `market_scorecard.json` | Our 2026 grade of Kalshi: called/missed and overall Brier `0.1117` |
| `receipts.json` | Fingerprints, hashes, 2027 scorecard |
| `sources.json` | Licence table |
| `draws_pres.bin` + `draws_pres.json` | 4,000 Novembers |
| `night.json`, `geo_*.json` | Election Night and maps |
| `distributions.json` | Seat and electoral-vote histograms |
| `single.html` | **Planned, not in v0.19.4.** The carried-over Election Night / single-file site. When Charlie adds it, list it in `manifest.json` with `bytes` and `sha256`. Until then the file must not sit unlisted in the release folder: the build rejects unlisted files and reports `single.html` by name. Staging builds fall back to the public root `single.html` so Election Night is not dropped. |

Margins are Republican-positive. Chances are 0–1.

## What the adapter refuses

- Unknown schema major
- Missing files or hash / byte-count drift
- Any file in the folder that `manifest.json` does not list, including an
  unlisted `single.html`
- Market prices, blends, or per-race market numbers (those keys are dropped
  even if a future bundle accidentally includes them)

## Numbers the site will not invent

The public pages print a figure only when this bundle publishes it.

- 2026 Kalshi Senate Brier `0.1117` is in `market_scorecard.json` `summary.brier`.
- The model's own 2026 Brier (`0.295` in the private workbook) is **not** in
  the v0.19.4 bundle. The methodology page says so and does not print `0.295`
  until a release publishes it. `Bundle.published_model_brier_2026()` looks
  for `receipts.scorecard.summary.brier_2026` (or `model_brier_2026`) and
  topline metrics of the same names.

## Previous release

"What moved and why" compares the current folder with the previous sibling
named by `attribution.json` `prev_version`, or the newest earlier folder
under `release/`.
