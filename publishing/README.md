# Site 45 publishing pipeline

Bundle reader: `publishing/bundle.py` (format in `BUNDLE_FORMAT.md`).
Staging preview: `publishing/STAGING.md`.

This folder runs Claude's site in public. It does not design the site.

`newsite/` was missing when this pipeline was written. The pipeline therefore
defines `publishing/INTERFACE.md` and tests against the labeled fixture in
`publishing/fixtures/newsite/`. When `newsite/build.py` lands, the same
command is used automatically.

## Local run

```
python3 -m pip install -r publishing/requirements.txt
python3 publishing/build.py --release release/v0.19.4 --out /tmp/site43 --work /tmp/site43-work --force-fixture
python3 publishing/gates/run_gates.py --site-dir /tmp/site43 --release release/v0.19.4 --db /tmp/site43-work/desk/desk.db
python3 -m pytest -q publishing/tests
python3 publishing/browser/run_browser_tests.py --site-dir /tmp/site43 --report-dir /tmp/site43-reports
```

## Staging build

```
python3 publishing/build.py \
  --release release/v0.19.4 \
  --previous-release release/v0.19.3 \
  --out /tmp/site45-staging \
  --work /tmp/site45-staging-work \
  --staging \
  --base-path /2028-election-model-site/staging \
  --base-url https://gcswain918-blip.github.io/2028-election-model-site/staging
```

See `publishing/STAGING.md` for the `/staging/` deploy and the auto-publish
setup on the public site repo.

Issue filing stays off unless `PUBLISHING_FILE_ISSUES=1`.

## Layout

- `build.py` — orchestrator
- `compile_desk.py` — release bundle → `desk.db` → static JSON
- `gates/run_gates.py` — four build-failing gates
- `og.py` — 1200×630 share images and og tags
- `seo.py` — sitemap, robots, 404
- `redirects.py` — Site 42 hash and path redirects
- `INTERFACE.md` — contract for `newsite/build.py`
- `FEATURES.md` — Site 42 carry-over list
- `CUTOVER.md` — one-time settings, not applied here
- `HANDOFF.md` — private/public repo split

Live Site 42 stays up until the Jan 15, 2027 cutover.
