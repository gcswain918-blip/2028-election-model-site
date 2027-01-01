# Cutover notes (Jan 15, 2027)

Do none of this before Garrett's go/no-go. Live Site 42
(`gcswain918-blip/2028-election-model-site` at `ec8acbd`) stays up until then.

This publishing PR does not merge, deploy, or change repository settings.

## Cross-repo handoff

The model repo `gcswain918-blip/Election-Model` is **private**. The site repo
`gcswain918-blip/2028-election-model-site` is **public**.

Public output may contain only:

- the release bundle (`releases/<version>/`)
- `newsite/` (Claude's site build)
- `publishing/` (this pipeline)
- the built static site

It must not contain `engine/`, `m28/`, `hist/`, `ledger/`, `out/`, the workbook,
or any secret.

During the shadow period, model builds copy `release/<version>/` to the site
repo as `releases/<version>/` on branch `incoming`. After cutover that copy
goes to `main`. The site workflow builds from `releases/` only.

## One-time settings at cutover

These are repository settings on the **public site repo**. They are listed
here and are not applied by this PR.

1. **Pages source:** Settings → Pages → Build and deployment → Source:
   **GitHub Actions**. The live site currently uses legacy branch deploy
   (`main` / `/`). Artifact deploy avoids the 10-builds-per-hour limit.
2. **Copy the workflow:** put `publishing/workflows/site-pages.yml` at
   `.github/workflows/site-pages.yml` on the site repo. Do not copy the
   private model tree.
3. **Cutover flag:** create repository variable `SITE43_CUTOVER=1` on the
   site repo. Until that variable is set, the workflow builds and gates but
   does not deploy.
4. **Keep github.io.** No custom domain. No paid add-ons.
5. **Keep the site repo public.**
6. After the first successful Site 43 deploy, confirm
   `https://gcswain918-blip.github.io/2028-election-model-site/` serves the
   new site and that old Site 42 hashes redirect.

## Rollback

Run the site workflow with `workflow_dispatch`:

- mode: `prebuilt`
- `prebuilt_dir`: a previously gated artifact folder committed or downloaded
  for that purpose

Gates still run on the prebuilt folder before deploy.
