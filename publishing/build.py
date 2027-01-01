#!/usr/bin/env python3
"""Site 43 public publishing pipeline.

  python3 publishing/build.py --release release/v0.19.4 --out /tmp/site43

Steps:
  1. Verify the release bundle hashes.
  2. Compile desk.db and static JSON from the bundle alone.
  3. Run newsite/build.py if present, otherwise the labeled fixture.
  4. Add publishing assets (desk JSON, release copy, OG, SEO, redirects, feeds).
  5. Run the four gates on the entire final output.

Does not deploy. Does not read private model code.
"""
from __future__ import annotations

import argparse
import hashlib
import json
import shutil
import subprocess
import sys
from pathlib import Path

sys.dont_write_bytecode = True

HERE = Path(__file__).resolve().parent
ROOT = HERE.parent
sys.path.insert(0, str(HERE))

import compile_desk  # noqa: E402
import feeds  # noqa: E402
import og  # noqa: E402
import redirects  # noqa: E402
import sanitize_carryover  # noqa: E402
import seo  # noqa: E402
from gates import run_gates  # noqa: E402

DEFAULT_BASE_PATH = "/2028-election-model-site"
DEFAULT_BASE_URL = "https://gcswain918-blip.github.io/2028-election-model-site"
PRIVATE_MARKERS = (
    "engine/release.py",
    "m28/build35.py",
    "README_MODEL.md",
)


def sha256_file(path: Path) -> str:
    return hashlib.sha256(path.read_bytes()).hexdigest()


def find_builder(force_fixture: bool) -> tuple[Path, str]:
    real = ROOT / "newsite" / "build.py"
    fixture = HERE / "fixtures" / "newsite" / "build.py"
    if force_fixture or not real.is_file():
        return fixture, "fixture"
    return real, "newsite"


def copy_release(release: Path, site: Path, version: str) -> None:
    dest = site / "releases" / version
    if dest.exists():
        shutil.rmtree(dest)
    shutil.copytree(release, dest)
    latest = {
        "model_version": version,
        "path": f"releases/{version}/",
        "schema_version": json.loads((release / "manifest.json").read_text())["schema_version"],
    }
    (site / "releases").mkdir(exist_ok=True)
    (site / "releases" / "latest.json").write_text(
        json.dumps(latest, indent=1) + "\n", encoding="utf-8"
    )


def copy_desk_json(desk_dir: Path, site: Path) -> None:
    dest = site / "data" / "desk"
    if dest.exists():
        shutil.rmtree(dest)
    shutil.copytree(desk_dir / "desk-json", dest)


def leak_scan(site: Path) -> list[str]:
    viol = []
    for path in site.rglob("*"):
        if not path.is_file():
            continue
        rel = path.relative_to(site).as_posix()
        if rel.endswith((".py", ".xlsx", ".pyc")):
            viol.append(f"{rel}: private-looking file type in public output")
        if path.suffix.lower() in {".html", ".js", ".json", ".txt", ".xml", ".css"}:
            text = path.read_text(encoding="utf-8", errors="replace")
            if "ghp_" in text or "github_pat_" in text:
                viol.append(f"{rel}: token-looking secret")
    return viol


def write_publishing_manifest(site: Path, meta: dict) -> None:
    files = {}
    for path in sorted(site.rglob("*")):
        if not path.is_file():
            continue
        rel = path.relative_to(site).as_posix()
        if rel == "publishing-manifest.json":
            continue
        files[rel] = sha256_file(path)
    payload = {
        "algorithm": "sha256",
        "site": "43",
        "builder": meta["builder"],
        "model_version": meta["model_version"],
        "base_path": meta["base_path"],
        "files": files,
    }
    (site / "publishing-manifest.json").write_text(
        json.dumps(payload, indent=1, sort_keys=True) + "\n", encoding="utf-8"
    )


def build_site(
    release: Path,
    out: Path,
    work: Path,
    base_path: str,
    base_url: str,
    force_fixture: bool = False,
    prebuilt: Path | None = None,
    previous_release: Path | None = None,
    staging: bool = False,
    site_release: str = "Site 45",
) -> dict:
    release = release.resolve()
    out = out.resolve()
    work = work.resolve()
    if out.exists():
        shutil.rmtree(out)
    out.mkdir(parents=True)
    work.mkdir(parents=True, exist_ok=True)

    manifest = compile_desk.verify_bundle(release)
    desk_dir = work / "desk"
    if desk_dir.exists():
        shutil.rmtree(desk_dir)
    desk_manifest = compile_desk.build(release, desk_dir)

    builder_path, builder_name = find_builder(force_fixture)
    if prebuilt:
        if out.exists():
            shutil.rmtree(out)
        shutil.copytree(prebuilt, out)
        builder_name = "prebuilt"
    else:
        cmd = [sys.executable, str(builder_path), str(release), str(out)]
        if builder_name == "newsite":
            cmd.extend(["--base-url", base_url.rstrip("/") + "/", "--site-release", site_release])
            if previous_release:
                cmd.extend(["--previous-release", str(previous_release)])
            if staging:
                cmd.append("--staging")
            single = release / "single.html"
            if not single.is_file():
                single = ROOT / "site" / "index.html"
            if not single.is_file():
                # Public site repo: keep Election Night from the live root file.
                single = ROOT / "single.html"
            if single.is_file():
                cmd.extend(["--single-file", str(single)])
        proc = subprocess.run(cmd, capture_output=True, text=True)
        if proc.returncode != 0:
            sys.stderr.write(proc.stdout + proc.stderr)
            raise SystemExit(f"{builder_name} build failed with exit {proc.returncode}")

    copy_desk_json(desk_dir, out)
    copy_release(release, out, manifest["model_version"])
    from changelog_diff import write as write_moved
    write_moved(release, out / "data" / "what-moved.json", previous_release)
    sanitize_carryover.sanitize_site(out)
    sanitize_carryover.restore_exact_brier(out, release)
    sanitize_carryover.anchor_polls(out)
    feeds.write_feeds(out, release, base_url)
    mapping = redirects.adapt_to_site(redirects.build_map(release), out)
    redirects.write_redirects_js(out, mapping, base_path)
    redirects.write_map_picks_js(out)
    redirects.inject_script(out, base_path)
    seo.write_nojekyll(out)
    seo.write_robots(out, base_url, staging=staging)
    seo.write_favicon(out)
    seo.write_404(out, base_path, staging=staging)
    og.generate(out, base_url, manifest["model_version"], manifest.get("asof") or "")
    seo.write_sitemap(out, base_url)
    # 404 is written after newsite; inject redirects and og if missing.
    redirects.inject_script(out, base_path)
    if staging:
        seo.mark_staging_noindex(out)

    leaks = leak_scan(out)
    if leaks:
        raise SystemExit("leak scan failed:\n  " + "\n  ".join(leaks[:20]))

    write_publishing_manifest(
        out,
        {
            "builder": builder_name,
            "model_version": manifest["model_version"],
            "base_path": base_path,
        },
    )

    size_problems = og.verify_sizes(out)
    if size_problems:
        raise SystemExit("share image size check failed:\n  " + "\n  ".join(size_problems))

    gates = run_gates.run(out, db_path=desk_dir / "desk.db", release=release)
    failed = {k: v for k, v in gates.items() if v}
    report = {
        "builder": builder_name,
        "model_version": manifest["model_version"],
        "desk_db_logical_sha256": desk_manifest["desk_db_logical_sha256"],
        "gates": {k: ("PASS" if not v else v) for k, v in gates.items()},
        "ok": not failed,
    }
    (work / "gate-report.json").write_text(json.dumps(report, indent=1) + "\n", encoding="utf-8")
    if failed:
        for name, viol in failed.items():
            print(f"FAIL {name}: {len(viol)}")
            for item in viol[:20]:
                print(f"    - {item}")
        raise SystemExit("gates failed")
    print(f"builder={builder_name} model={manifest['model_version']} gates=PASS out={out}")
    return report


def main(argv=None) -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("--release", required=True)
    ap.add_argument("--out", required=True)
    ap.add_argument("--work", default=None)
    ap.add_argument("--base-path", default=DEFAULT_BASE_PATH)
    ap.add_argument("--base-url", default=DEFAULT_BASE_URL)
    ap.add_argument("--force-fixture", action="store_true")
    ap.add_argument("--prebuilt", default=None, help="Skip the site build and publish this folder")
    ap.add_argument("--previous-release", default=None)
    ap.add_argument("--staging", action="store_true")
    ap.add_argument("--site-release", default="Site 45")
    args = ap.parse_args(argv)
    work = Path(args.work) if args.work else Path(args.out).resolve().parent / (Path(args.out).name + "-work")
    prev = Path(args.previous_release) if args.previous_release else None
    if prev is None:
        from bundle import find_previous
        prev = find_previous(Path(args.release))
    build_site(
        Path(args.release),
        Path(args.out),
        work,
        args.base_path,
        args.base_url,
        force_fixture=args.force_fixture,
        prebuilt=Path(args.prebuilt) if args.prebuilt else None,
        previous_release=prev,
        staging=args.staging,
        site_release=args.site_release,
    )
    return 0


if __name__ == "__main__":
    sys.exit(main())
