# Interface: `newsite/build.py`

Claude owns the site. Publishing owns running it in public.

## Command

```
python3 newsite/build.py <release_folder> <out_folder>
```

- `<release_folder>` is one published bundle, for example `release/v0.19.4/`
  or, on the public site repo, `releases/v0.19.4/`.
- `<out_folder>` is an empty or replaceable directory. The script writes a
  finished static site there and exits 0. Any other exit code fails the
  pipeline.
- No network. No workbook. No `m28/`, `engine/`, `site/`, or live Site 42 files.
- Schema: accept `manifest.json` `schema_version` 1.x. Refuse an unknown major.

Until `newsite/build.py` exists, the pipeline runs the labeled fixture
`publishing/fixtures/newsite/build.py`, which implements this same command.

## What the build must write

A static site that works under `/2028-election-model-site/`:

| Path | Page |
|---|---|
| `/` | The Stage: one map, president / Senate / governor / House views, time slider, click-a-state what-ifs labeled scenario |
| `/state/<CODE>/` | One page per `states.json` row, including ME-1, ME-2, NE-1, NE-2, NE-3, DC |
| `/senate/<ST>/` | One page per Senate race |
| `/governor/<ST>/` | One page per governor race (`KY`). The fixture used `KY-2027`. |
| `/house/<DISTRICT>/` | One page per House seat, using the published district code (`PA-7`, `AK-AL`) |
| `/night/` | Election Night, carried over. The fixture used `/election-night/`. |
| `/forecast/` | Your forecast / scenarios. The fixture used `/your-forecast/`. |
| `/receipts/` | Receipts |
| `/methodology/` | Methodology |
| `/notes/` | Changelog and site release notes. The fixture used `/changelog/`. |
| `/moved/` | Why it moved |
| `/embed/*.html` | Substack embeds, each under 50 KB, showing version and date |

Use directory indexes (`state/PA/index.html`) so GitHub Pages can serve
`/state/PA/`.

## Data rules

- Show only numbers the model has published in the release bundle.
- Never change model data.
- Market data is outbound links from `market_links.json` only.
- Keep the historical 2026 Kalshi Senate Brier score `0.1117`.
- Do not publish AAA gas prices, University of Michigan consumer sentiment,
  University of Michigan 1-year inflation expectations, or Cook ratings.
- No "Ask the model" or chat feature.
- No links to `claude.ai/artifact/`.
- Self-hosted fonts. No Google Fonts.
- No tokens or secrets.

## What publishing adds after the build

Publishing does not restyle Claude's pages. It adds:

- `data/desk/*.json` compiled from build-time `desk.db`
- a copy of the release bundle at `releases/<version>/`
- share images at `/og/<route>.png` (1200×630) and og meta tags
- `sitemap.xml`, `robots.txt`, `404.html`, `.nojekyll`
- Site 42 hash and path redirects (`assets/redirects.js`)
- `feed.xml` and `calendar.ics` if the build did not write them
- `publishing-manifest.json` with a SHA-256 of every output file

If the build already wrote `feed.xml` or `calendar.ics`, publishing overwrites
them with the changelog-derived copies so the public feeds stay consistent.

## Carry-over checklist

See `publishing/FEATURES.md` for the Site 42 features the build must keep.
