# Staging on GitHub Pages

The live site is served from the root of
`gcswain918-blip/2028-election-model-site` (`main`). This redesign is previewed
at:

https://gcswain918-blip.github.io/2028-election-model-site/staging/

Live Site 44 files at the repository root stay untouched.

## Exact staging build command

From the Election-Model repo, on the Site 45 branch:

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

Then copy only the built folder into the site repo:

```
python3 publishing/deploy_staging.py \
  --site-repo /path/to/2028-election-model-site \
  --built /tmp/site45-staging
```

`deploy_staging.py` fingerprints every live file outside `staging/` and refuses
to finish if any live hash changed.

## Why a `/staging/` subpath

GitHub Pages for this project site already publishes the repository root.
Adding a `staging/` folder leaves every existing live file in place.

## noindex

Every staging HTML page, including `404.html` and the Substack embeds, carries
`<meta name="robots" content="noindex,nofollow">`. The staging folder also
ships `robots.txt` with `Disallow: /`. The live root `robots.txt` is not edited.

## Auto-publish without a human

`cursor[bot]` cannot push to the public site repo. The least-privilege free
path is a workflow **in the public site repo**, using that repo's
`GITHUB_TOKEN`. No Election-Model secret is required.

The workflow source lives in this PR at
`publishing/workflows/site-staging.yml`. It builds from public
`releases/<version>/` plus public-safe `newsite/` and `publishing/`, deploys
only `staging/`, and leaves live files untouched.

### One-time setup on the box

Do these on `gcswain918-blip/2028-election-model-site`. Do not put tokens in
code.

1. Copy only new, audited build code onto `main`:
   - Publishing code goes in `publishing/`.
   - `publishing/workflows/site-staging.yml` goes to `.github/workflows/site-staging.yml`.
   - Do not overwrite the existing `newsite/` on `main` while Site 44 is live.
     Put the redesigned `newsite/` on `incoming` instead.
2. In the site repo: Settings → Actions → General → Workflow permissions →
   **Read and write**.
3. Create branch `incoming` from `main` if it does not exist.
4. After each new model release, copy only public files to `incoming`:
   - `releases/<version>/` (the bundle)
   - `releases/latest.json`, preferably with `path` set to `releases/<version>/`
     (`release/<version>/` is also accepted)
   - updated `newsite/` and `publishing/` if the site code changed
   Copy only the files in the model repo's release bundle. Do not include a
   `single.html` that is not listed in the bundle manifest; the build rejects
   unlisted files and names `single.html` in the error. If a release has no
   `single.html`, the workflow uses the public root `single.html` only on the
   runner to preserve Election Night.
5. Push `incoming`. The workflow builds, gates, and commits only `staging/`
   on `main`.
6. Or run the workflow by hand: Actions → site-staging → Run workflow.
   Manual runs also build from `incoming`.

Until those files are on the site repo, rebuild staging with the command
above and push `staging/` from a checkout that already has write access.

## What this does not do

- It does not replace Site 44 on the live homepage.
- It does not change repository Pages settings.
- It does not post to X or Substack.
- It does not store a deploy key or personal token in this repository.
