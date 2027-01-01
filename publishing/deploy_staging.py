#!/usr/bin/env python3
"""Copy a gated staging build into the public site repo under /staging/.

Live files at the site-repo root are left untouched. Staging pages are noindex.

  python3 publishing/deploy_staging.py --site-repo /path/to/2028-election-model-site --built /tmp/site45
"""
from __future__ import annotations

import argparse
import hashlib
import shutil
import sys
from pathlib import Path

LIVE_KEEP_OUT = {".git"}


def sha256_file(path: Path) -> str:
    return hashlib.sha256(path.read_bytes()).hexdigest()


def live_fingerprint(site_repo: Path) -> dict[str, str]:
    out = {}
    for path in sorted(site_repo.rglob("*")):
        if not path.is_file():
            continue
        rel = path.relative_to(site_repo).as_posix()
        if rel.startswith(".git/") or rel == ".git" or rel.startswith("staging/"):
            continue
        out[rel] = sha256_file(path)
    return out


def deploy(site_repo: Path, built: Path) -> None:
    site_repo = site_repo.resolve()
    built = built.resolve()
    if not (built / "index.html").is_file():
        raise SystemExit(f"built site missing index.html: {built}")
    before = live_fingerprint(site_repo)
    dest = site_repo / "staging"
    if dest.exists():
        shutil.rmtree(dest)
    shutil.copytree(built, dest)
    after = live_fingerprint(site_repo)
    if before != after:
        changed = sorted(set(before) | set(after))
        drift = [k for k in changed if before.get(k) != after.get(k)]
        raise SystemExit("live files changed during staging deploy: " + ", ".join(drift[:20]))
    print(f"staging written to {dest} ({sum(1 for _ in dest.rglob('*') if _.is_file())} files)")
    print("live root fingerprint unchanged")


def main(argv=None) -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("--site-repo", required=True)
    ap.add_argument("--built", required=True)
    args = ap.parse_args(argv)
    deploy(Path(args.site_repo), Path(args.built))
    return 0


if __name__ == "__main__":
    sys.exit(main())
