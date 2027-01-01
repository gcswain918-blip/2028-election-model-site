#!/usr/bin/env python3
"""Desktop and phone browser tests for the published Site 43 output.

Screenshots on failure go to --report-dir. GitHub issue filing is OFF unless
PUBLISHING_FILE_ISSUES=1. This task never sets that flag.
"""
from __future__ import annotations

import argparse
import json
import os
import subprocess
import sys
import time
import urllib.request
from pathlib import Path

HERE = Path(__file__).resolve().parent
PUB = HERE.parent
PREFIX = "/2028-election-model-site"
VIEWPORTS = (("desktop", 1280, 800), ("phone", 390, 844), ("phone360", 360, 800))
def existing_pages(site: Path) -> tuple[str, ...]:
    candidates = (
        "/",
        "/state/PA/",
        "/senate/GA/",
        "/governor/KY/",
        "/governor/KY-2027/",
        "/house/PA-7/",
        "/house/PA-07/",
        "/night/",
        "/election-night/",
        "/forecast/",
        "/your-forecast/",
        "/receipts/",
        "/methodology/",
        "/notes/",
        "/changelog/",
        "/moved/",
        "/why-it-moved/",
    )
    pages = []
    for path in candidates:
        rel = path.strip("/")
        target = site / "index.html" if not rel else site / rel / "index.html"
        if target.is_file():
            pages.append(path)
    return tuple(pages)


def existing_redirects(site: Path) -> tuple[tuple[str, str], ...]:
    mapping = json.loads((site / "assets" / "redirects.json").read_text(encoding="utf-8"))
    wanted = (
        "#state-pa",
        "#senate-ga",
        "#gov-ky",
        "#house-pa-7",
        "#election-night",
        "#why-it-moved",
        "#map",
        "#polls",
        "#candidate-harris",
        "#candidate-vance",
        "#gov-kentucky",
        "#gov-mississippi",
        "#gov-louisiana",
        "#senate-minnesota",
        "#senate-georgia",
        "#senate-new hampshire",
    )
    out = []
    for hash_ in wanted:
        dest = mapping["hashes"].get(hash_[1:])
        if dest is None:
            continue
        if dest.startswith("#"):
            out.append((hash_, "/" + dest))
        else:
            out.append((hash_, "/" + dest if dest else "/"))
    return tuple(out)


def mapping_share_is_stage(site: Path) -> bool:
    mapping = json.loads((site / "assets" / "redirects.json").read_text(encoding="utf-8"))
    return mapping.get("map_share") == "stage"


def wait_up(url: str, tries: int = 40) -> None:
    for _ in range(tries):
        try:
            urllib.request.urlopen(url, timeout=1)
            return
        except Exception:
            time.sleep(0.25)
    raise SystemExit(f"server did not start: {url}")


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("--site-dir", required=True)
    ap.add_argument("--report-dir", default="publishing-reports")
    ap.add_argument("--port", type=int, default=8043)
    args = ap.parse_args()

    report_dir = Path(args.report_dir)
    shot_dir = report_dir / "screenshots"
    shot_dir.mkdir(parents=True, exist_ok=True)
    site = Path(args.site_dir)
    pages = existing_pages(site)
    hash_redirects = existing_redirects(site)

    server = subprocess.Popen(
        [
            sys.executable,
            str(PUB / "serve.py"),
            "--dir",
            args.site_dir,
            "--prefix",
            PREFIX,
            "--port",
            str(args.port),
        ]
    )
    base = f"http://127.0.0.1:{args.port}{PREFIX}"
    failures = []
    try:
        wait_up(base + "/")
        from playwright.sync_api import sync_playwright

        with sync_playwright() as p:
            browser = p.chromium.launch()
            for vp_name, width, height in VIEWPORTS:
                context = browser.new_context(viewport={"width": width, "height": height})
                page = context.new_page()
                page_errors = []
                page.on("pageerror", lambda err: page_errors.append(str(err)))
                for path in pages:
                    page_errors.clear()
                    url = base + path
                    try:
                        resp = page.goto(url, wait_until="networkidle", timeout=30000)
                        status = resp.status if resp else 0
                        if status != 200:
                            raise AssertionError(f"HTTP {status}")
                        if page_errors:
                            raise AssertionError("page errors: " + "; ".join(page_errors))
                        overflow = page.evaluate(
                            "() => document.documentElement.scrollWidth > document.documentElement.clientWidth + 2"
                        )
                        if overflow:
                            raise AssertionError("sideways scroll")
                        if path == "/":
                            header = page.evaluate(
                                """() => {
                                  const brand = document.querySelector('.brand');
                                  const nav = document.querySelector('.nav');
                                  const word = document.querySelector('.brand .word');
                                  if (!brand || !nav || !word) return {ok:false, reason:'header missing'};
                                  const b = brand.getBoundingClientRect();
                                  const n = nav.getBoundingClientRect();
                                  const clippedBrand = b.right > window.innerWidth + 1 || b.left < -1;
                                  const navOverflow = nav.scrollWidth > nav.clientWidth + 1;
                                  const last = nav.querySelector('a:last-child');
                                  if (last) last.scrollIntoView({inline:'end', block:'nearest'});
                                  const lastBox = last ? last.getBoundingClientRect() : null;
                                  const lastVisible = !lastBox || (lastBox.right <= window.innerWidth + 2 && lastBox.left >= -2);
                                  const brandLines = Math.round(b.height / 22);
                                  return {
                                    ok: !clippedBrand && lastVisible && b.height <= 56 && n.width <= window.innerWidth + 1,
                                    clippedBrand, navOverflow, lastVisible, brandHeight: b.height, brandLines,
                                    brandRight: b.right, navRight: n.right, width: window.innerWidth
                                  };
                                }"""
                            )
                            if not header.get("ok"):
                                raise AssertionError(f"header/nav clipped: {header}")
                        fonts = page.evaluate(
                            """() => [...document.fonts].map(f => f.family)"""
                        )
                        if not any("Public Sans" in f or "Big Shoulders" in f for f in fonts):
                            # FontFaceSet may be empty until used; check computed style.
                            family = page.evaluate("() => getComputedStyle(document.body).fontFamily")
                            if "Public Sans" not in family and "sans-serif" not in family:
                                raise AssertionError(f"unexpected font {family}")
                    except Exception as exc:
                        name = f"{vp_name}{path.replace('/', '_') or '_home'}.png"
                        page.screenshot(path=str(shot_dir / name), full_page=True)
                        failures.append(
                            {
                                "viewport": vp_name,
                                "path": path,
                                "error": str(exc),
                                "screenshot": str(shot_dir / name),
                            }
                        )
                # Hash redirects on the home URL.
                for hash_, dest in hash_redirects:
                    try:
                        page.goto("about:blank")
                        page.goto(base + "/" + hash_, wait_until="networkidle", timeout=30000)
                        page.wait_for_timeout(400)
                        final = page.url
                        if dest.rstrip("/") == "":
                            path = final.split("#", 1)[0].rstrip("/")
                            if not path.endswith("/2028-election-model-site"):
                                raise AssertionError(f"expected home, got {final}")
                        elif dest not in final:
                            raise AssertionError(f"expected {dest} in {final}")
                        if hash_ == "#polls" and dest.endswith("#polls"):
                            if not page.locator("#polls").count():
                                raise AssertionError("polls section missing")
                        if hash_ == "#candidate-harris":
                            if "/methodology/" in final:
                                raise AssertionError("candidate link still lands on methodology")
                    except Exception as exc:
                        name = f"{vp_name}_redirect_{hash_.strip('#')}.png"
                        page.screenshot(path=str(shot_dir / name), full_page=True)
                        failures.append(
                            {
                                "viewport": vp_name,
                                "path": hash_,
                                "error": str(exc),
                                "screenshot": str(shot_dir / name),
                            }
                        )
                # Shared Make a Map picks stay on the Stage.
                if mapping_share_is_stage(site):
                    try:
                        page.goto(base + "/#map-pa-r-mi-d", wait_until="networkidle", timeout=30000)
                        page.wait_for_timeout(1200)
                        locked = page.evaluate(
                            """() => ({
                              pa: !!document.querySelector('#map path[data-code="PA"].locked-R'),
                              mi: !!document.querySelector('#map path[data-code="MI"].locked-D'),
                              scenario: (document.getElementById('hero') || {}).innerText || ''
                            })"""
                        )
                        if not locked["pa"] or not locked["mi"]:
                            raise AssertionError(f"map picks not restored: {locked}")
                        if "Pennsylvania" not in locked["scenario"] or "Michigan" not in locked["scenario"]:
                            raise AssertionError("scenario headline missing shared picks")
                        page.goto(base + "/", wait_until="networkidle", timeout=30000)
                        page.wait_for_timeout(800)
                        hero = page.locator("#hero").inner_text()
                        if "0.1117" not in hero:
                            raise AssertionError(f"Stage Brier is not 0.1117: {hero}")
                        if "0.112" in hero:
                            raise AssertionError("Stage still shows rounded Brier 0.112")
                    except Exception as exc:
                        name = f"{vp_name}_map_picks.png"
                        page.screenshot(path=str(shot_dir / name), full_page=True)
                        failures.append(
                            {
                                "viewport": vp_name,
                                "path": "#map-pa-r-mi-d",
                                "error": str(exc),
                                "screenshot": str(shot_dir / name),
                            }
                        )
                context.close()
            browser.close()
    finally:
        server.terminate()
        try:
            server.wait(timeout=5)
        except Exception:
            server.kill()

    report = {
        "ok": not failures,
        "failures": failures,
        "file_issues": os.environ.get("PUBLISHING_FILE_ISSUES") == "1",
    }
    (report_dir / "browser-report.json").write_text(json.dumps(report, indent=1) + "\n")
    if failures:
        print(f"BROWSER FAIL: {len(failures)} failure(s)")
        for item in failures:
            print(f"  - {item['viewport']} {item['path']}: {item['error']}")
        if report["file_issues"]:
            subprocess.run(
                [sys.executable, str(HERE / "file_issues.py"), str(report_dir / "browser-report.json")],
                check=False,
            )
        return 1
    print("BROWSER PASS")
    return 0


if __name__ == "__main__":
    sys.exit(main())
