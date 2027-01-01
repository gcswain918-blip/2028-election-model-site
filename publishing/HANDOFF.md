# Cross-repo handoff

## What CI in the private repo does

`.github/workflows/site43-publish.yml` checks out the private model repo,
builds the public site from `release/<version>/` plus `newsite/` (or the
fixture), runs the four gates, and uploads `_site` as a workflow artifact
named `site43-public`.

The deploy job is skipped unless `github.repository` is the public site repo
**and** `vars.SITE43_CUTOVER == '1'`. Running this workflow on
`Election-Model` cannot replace live Site 42.

## What must never be uploaded

The leak scan fails the build if the public output contains `.py` files,
`.xlsx` files, private path markers (`engine/release.py`, `m28/build35.py`,
`README_MODEL.md`, `ledger/polls.csv`), or token-looking strings.

`desk.db` is a build-time file. It stays in the work directory. Only the
compiled `data/desk/*.json` files ship.

## Cost

GitHub Actions minutes on public and private repos in this account, GitHub
Pages, and github.io hosting are the existing free path. This pipeline adds
no paid service, no custom domain, and no API keys.
