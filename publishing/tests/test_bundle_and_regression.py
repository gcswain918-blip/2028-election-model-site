#!/usr/bin/env python3
"""Adapter, changelog, and regression tests for banned public data."""
from __future__ import annotations

import hashlib
import json
import shutil
import subprocess
import sys
import tempfile
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
PUB = ROOT / "publishing"
sys.path.insert(0, str(PUB))

import compile_desk  # noqa: E402
from bundle import find_previous, load  # noqa: E402
from changelog_diff import diff  # noqa: E402
from gates import run_gates  # noqa: E402

RELEASE = ROOT / "release" / "v0.19.4"
PREV = ROOT / "release" / "v0.19.3"


class BundleAdapter(unittest.TestCase):
    def test_loads_current_bundle(self):
        b = load(RELEASE)
        self.assertEqual(b.version, "v0.19.4")
        self.assertEqual(b.schema_version, "1.3.0")
        self.assertIn("p_dem_pres", b.topline())
        links = b.market_links()
        self.assertTrue(links)
        for row in links:
            self.assertEqual(set(row) <= {"race_id", "venue", "url", "contest"}, True)
            self.assertTrue(row["url"].startswith("https://"))
            self.assertNotIn("price", row)

    def test_model_brier_2026_not_invented(self):
        bundle = load(RELEASE)
        self.assertIsNone(bundle.published_model_brier_2026())
        self.assertIsNone(bundle.published_model_brier_2026_senate())

    def test_model_brier_fields_read_from_receipts(self):
        with tempfile.TemporaryDirectory() as tmp:
            rel = Path(tmp) / "rel"
            shutil.copytree(RELEASE, rel)
            receipts = json.loads((rel / "receipts.json").read_text(encoding="utf-8"))
            summary = receipts["scorecard"]["summary"]
            summary["brier_2026"] = 0.295
            summary["brier_2026_n"] = 79
            summary["brier_2026_senate"] = 0.264
            summary["brier_2026_senate_n"] = 17
            (rel / "receipts.json").write_text(json.dumps(receipts), encoding="utf-8")
            manifest = json.loads((rel / "manifest.json").read_text(encoding="utf-8"))
            raw = (rel / "receipts.json").read_bytes()
            for entry in manifest["files"]:
                if entry.get("path") == "receipts.json":
                    entry["sha256"] = hashlib.sha256(raw).hexdigest()
                    entry["bytes"] = len(raw)
            (rel / "manifest.json").write_text(json.dumps(manifest), encoding="utf-8")
            bundle = load(rel)
            self.assertEqual(bundle.published_model_brier_2026(), 0.295)
            self.assertEqual(bundle.published_model_brier_2026_n(), 79)
            self.assertEqual(bundle.published_model_brier_2026_senate(), 0.264)
            self.assertEqual(bundle.published_model_brier_2026_senate_n(), 17)

    def test_kalshi_brier_is_published_exact(self):
        summary = load(RELEASE).market_scorecard()["summary"]
        self.assertEqual(summary["brier"], 0.1117)

    def test_previous_release_found(self):
        prev = find_previous(RELEASE)
        self.assertIsNotNone(prev)
        self.assertEqual(prev.name, "v0.19.3")

    def test_changelog_uses_published_deltas(self):
        payload = diff(RELEASE, PREV)
        self.assertEqual(payload["prev_version"], "v0.19.3")
        house = next(h for h in payload["headlines"] if h["metric"] == "p_rep_house")
        self.assertAlmostEqual(house["was"], 0.4046)
        self.assertAlmostEqual(house["now"], 0.3913)
        reader = payload["reader"]["text"]
        self.assertIn("Republican chance of winning the House", reader)
        self.assertIn("39.1%", reader)
        self.assertNotIn("engine/settings.py", reader)
        self.assertNotIn("REDISTRICTING", reader)
        self.assertNotIn("…", reader)
        self.assertNotIn("...", reader)

    def test_compile_desk_reads_brier_from_bundle(self):
        src = Path(compile_desk.__file__).read_text(encoding="utf-8")
        self.assertNotIn("0.1117", src)
        compile_desk.verify_bundle(RELEASE)
        published = load(RELEASE).market_scorecard()["summary"]["brier"]
        self.assertEqual(compile_desk.HISTORICAL_BRIER["brier_market"], published)
        self.assertEqual(compile_desk.HISTORICAL_BRIER["n"], 10)

    def test_unlisted_single_html_is_reported(self):
        with tempfile.TemporaryDirectory() as tmp:
            rel = Path(tmp) / "rel"
            shutil.copytree(RELEASE, rel)
            (rel / "single.html").write_text("<html>unlisted</html>", encoding="utf-8")
            with self.assertRaises(SystemExit) as caught:
                compile_desk.verify_bundle(rel)
            self.assertIn("unlisted single.html", str(caught.exception))


class BannedRowsStayOut(unittest.TestCase):
    def test_aaa_and_umich_cannot_return(self):
        with tempfile.TemporaryDirectory() as tmp:
            site = Path(tmp)
            (site / "data").mkdir()
            (site / "index.html").write_text("<html><body>clean forecast</body></html>", encoding="utf-8")
            (site / "publishing-manifest.json").write_text('{"files":{}}', encoding="utf-8")
            (site / "data" / "econ.json").write_text(
                json.dumps(
                    {
                        "gas": [
                            {
                                "m": "2026-10",
                                "price": 4.37,
                                "source_provider": "AAA",
                            }
                        ],
                        "econ": [
                            {
                                "k": "Consumer sentiment (Michigan index)",
                                "v": 51.5,
                            },
                            {
                                "k": "Inflation expected over the next year",
                                "v": 3.7,
                            },
                        ],
                    }
                ),
                encoding="utf-8",
            )
            result = run_gates.run(site, gates=(2, 3))
            self.assertTrue(result["gate2_gas_aaa_eia"], "AAA gas rows must fail the build")
            self.assertTrue(result["gate3_umich_cook"], "UMich rows must fail the build")

    def test_clean_release_bundle_has_no_aaa_or_umich_rows(self):
        blob = ""
        for path in RELEASE.iterdir():
            # sources.json is the licence registry: it records AAA and UMich as
            # public_ok false. That is not a published gas or sentiment row.
            if path.name == "sources.json":
                continue
            if path.suffix.lower() in {".json", ".csv", ".txt"}:
                blob += path.read_text(encoding="utf-8", errors="replace")
        self.assertNotIn("gasprices.aaa.com", blob.lower())
        self.assertNotRegex(blob, r"source_provider['\"]?\s*[:=]\s*['\"]AAA['\"]")
        self.assertNotIn("Consumer sentiment (Michigan index)", blob)
        self.assertNotIn("Inflation expected over the next year", blob)


class StagingNoindex(unittest.TestCase):
    def test_every_staging_html_page_is_noindex(self):
        with tempfile.TemporaryDirectory() as tmp:
            out = Path(tmp) / "site"
            work = Path(tmp) / "work"
            proc = subprocess.run(
                [
                    sys.executable,
                    str(PUB / "build.py"),
                    "--release",
                    str(RELEASE),
                    "--previous-release",
                    str(PREV),
                    "--out",
                    str(out),
                    "--work",
                    str(work),
                    "--staging",
                    "--base-path",
                    "/2028-election-model-site/staging",
                    "--base-url",
                    "https://gcswain918-blip.github.io/2028-election-model-site/staging",
                ],
                capture_output=True,
                text=True,
            )
            self.assertEqual(proc.returncode, 0, proc.stdout + proc.stderr)
            missing = []
            for path in out.rglob("*.html"):
                text = path.read_text(encoding="utf-8", errors="replace")
                if "noindex" not in text:
                    missing.append(path.relative_to(out).as_posix())
            self.assertEqual(missing, [])
            for rel in ("404.html", "embed/president.html", "embed/senate.html", "embed/house.html"):
                self.assertIn("noindex", (out / rel).read_text(encoding="utf-8"), rel)
            self.assertTrue((out / "favicon.svg").is_file())
            self.assertTrue((out / "favicon.ico").is_file())
            self.assertTrue((out / "night" / "index.html").is_file())
            self.assertEqual(
                (out / "night" / "favicon.ico").read_bytes(),
                (out / "favicon.ico").read_bytes(),
            )
            home = (out / "index.html").read_text(encoding="utf-8")
            self.assertIn('href="./favicon.svg"', home)
            night = (out / "night" / "index.html").read_text(encoding="utf-8")
            self.assertIn('rel="icon" href="../favicon.svg"', night)
            self.assertNotIn("engine/settings.py", home)


def _rehash_receipts(rel: Path) -> None:
    manifest = json.loads((rel / "manifest.json").read_text(encoding="utf-8"))
    raw = (rel / "receipts.json").read_bytes()
    for entry in manifest["files"]:
        if entry.get("path") == "receipts.json":
            entry["sha256"] = hashlib.sha256(raw).hexdigest()
            entry["bytes"] = len(raw)
    (rel / "manifest.json").write_text(json.dumps(manifest), encoding="utf-8")


class TrackRecordScores(unittest.TestCase):
    def test_methodology_shows_published_model_scores_beside_kalshi(self):
        with tempfile.TemporaryDirectory() as tmp:
            rel = Path(tmp) / "rel"
            out = Path(tmp) / "site"
            shutil.copytree(RELEASE, rel)
            receipts = json.loads((rel / "receipts.json").read_text(encoding="utf-8"))
            summary = receipts["scorecard"]["summary"]
            summary["brier_2026"] = 0.295
            summary["brier_2026_n"] = 79
            summary["brier_2026_senate"] = 0.264
            summary["brier_2026_senate_n"] = 17
            (rel / "receipts.json").write_text(json.dumps(receipts), encoding="utf-8")
            _rehash_receipts(rel)
            proc = subprocess.run(
                [sys.executable, str(ROOT / "newsite" / "build.py"), str(rel), str(out)],
                capture_output=True,
                text=True,
            )
            self.assertEqual(proc.returncode, 0, proc.stdout + proc.stderr)
            method = (out / "methodology" / "index.html").read_text(encoding="utf-8")
            self.assertIn("0.264", method)
            self.assertIn("0.1117", method)
            self.assertIn("0.295", method)
            self.assertIn("17 Senate races", method)
            self.assertIn("2026 was a miss", method)
            self.assertIn(
                "2026 was a miss. Brier: <b>0.295</b> across 79 races overall and "
                "<b>0.264</b> across 17 Senate races.",
                method,
            )
            self.assertNotIn("Like for like", method)
            self.assertNotIn("size of the Democratic wave", method)
            label = method.find("2026 Senate races (different race sets)")
            self.assertGreater(label, 0)
            end = method.find("</ul>", label)
            comparison = method[label:end]
            self.assertIn("<b>0.264</b> on 17 Senate races", comparison)
            self.assertIn("<b>0.1117</b> on 10 Senate races", comparison)

    def test_missing_model_scores_are_omitted(self):
        with tempfile.TemporaryDirectory() as tmp:
            rel = Path(tmp) / "rel"
            out = Path(tmp) / "site"
            shutil.copytree(RELEASE, rel)
            proc = subprocess.run(
                [sys.executable, str(ROOT / "newsite" / "build.py"), str(rel), str(out)],
                capture_output=True,
                text=True,
            )
            self.assertEqual(proc.returncode, 0, proc.stdout + proc.stderr)
            method = (out / "methodology" / "index.html").read_text(encoding="utf-8")
            self.assertIn("0.1117", method)
            self.assertNotIn("0.295", method)
            self.assertNotIn("0.264", method)
            self.assertNotIn("Like for like", method)
            self.assertNotIn("2026 Senate races (different race sets)", method)
            self.assertNotIn("size of the Democratic wave", method)

    def test_missing_kalshi_score_fails_the_build(self):
        with tempfile.TemporaryDirectory() as tmp:
            rel = Path(tmp) / "rel"
            shutil.copytree(RELEASE, rel)
            score = json.loads((rel / "market_scorecard.json").read_text(encoding="utf-8"))
            score["summary"].pop("brier", None)
            (rel / "market_scorecard.json").write_text(json.dumps(score), encoding="utf-8")
            manifest = json.loads((rel / "manifest.json").read_text(encoding="utf-8"))
            raw = (rel / "market_scorecard.json").read_bytes()
            for entry in manifest["files"]:
                if entry.get("path") == "market_scorecard.json":
                    entry["sha256"] = hashlib.sha256(raw).hexdigest()
                    entry["bytes"] = len(raw)
            (rel / "manifest.json").write_text(json.dumps(manifest), encoding="utf-8")
            with self.assertRaises(SystemExit) as caught:
                compile_desk.verify_bundle(rel)
            self.assertIn("summary.brier is required", str(caught.exception))
